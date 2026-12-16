import { createSign } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
if (existsSync(`${root}.env`)) process.loadEnvFile(`${root}.env`);

const keyFile = process.env.GOOGLE_KEY_FILE || `${homedir()}/.config/utilitools/google.json`;
const propertyId = process.env.GA4_PROPERTY_ID;
const domain = "utilitools.com.br";
const siteUrl = `https://${domain}`;
const withIndexing = process.argv.includes("--index");
const PERIOD_DAYS = 28;
const SEARCH_CONSOLE_LAG_DAYS = 3;
const SPEED_PATHS = [
  "/",
  "/gerar-cpf/",
  "/calcular-idade/",
  "/contar-dias/",
  "/gerador-de-qr-code-pix/",
  "/formatar-json/",
  "/en/cpf-generator/",
];
const SPEED_CONCURRENCY = 4;
const SPEED_CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const SPEED_METRICS = {
  fcp: "first-contentful-paint",
  lcp: "largest-contentful-paint",
  tbt: "total-blocking-time",
  cls: "cumulative-layout-shift",
  speedIndex: "speed-index",
};

function fail(message) {
  console.error(message);
  process.exit(1);
}

async function request(url, { token, body } = {}) {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status} ${new URL(url).hostname}: ${text.slice(0, 600)}`);
  return JSON.parse(text);
}

async function accessToken() {
  if (!existsSync(keyFile)) fail(`Chave da conta de serviço não encontrada em ${keyFile}`);
  const key = JSON.parse(await readFile(keyFile, "utf-8"));
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: key.client_email,
    scope:
      "openid https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(key.private_key, "base64url");
  const { access_token } = await request("https://oauth2.googleapis.com/token", {
    body: { grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` },
  });
  return access_token;
}

function dateDaysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
}

function periods(lag) {
  return {
    current: { startDate: dateDaysAgo(lag + PERIOD_DAYS - 1), endDate: dateDaysAgo(lag) },
    previous: { startDate: dateDaysAgo(lag + PERIOD_DAYS * 2 - 1), endDate: dateDaysAgo(lag + PERIOD_DAYS) },
  };
}

async function findSearchConsoleSite(token) {
  const { siteEntry = [] } = await request("https://searchconsole.googleapis.com/webmasters/v3/sites", { token });
  const candidates = [`sc-domain:${domain}`, `${siteUrl}/`, `https://www.${domain}/`];
  const site = candidates.find((candidate) => siteEntry.some((entry) => entry.siteUrl === candidate));
  if (!site) throw new Error("A conta de serviço ainda não tem acesso à propriedade no Search Console");
  return site;
}

async function searchConsole(token) {
  const site = await findSearchConsoleSite(token);
  const base = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}`;
  const { current, previous } = periods(SEARCH_CONSOLE_LAG_DAYS);
  const query = async (range, dimensions, rowLimit = 1000) => {
    const { rows = [] } = await request(`${base}/searchAnalytics/query`, { token, body: { ...range, dimensions, rowLimit } });
    return rows.map(({ keys = [], clicks, impressions, ctr, position }) => ({
      ...Object.fromEntries(dimensions.map((dimension, index) => [dimension, keys[index]])),
      clicks,
      impressions,
      ctr: Number((ctr * 100).toFixed(2)),
      position: Number(position.toFixed(1)),
    }));
  };
  const [total, previousTotal, days, pages, previousPages, queries, pageQueries, countries, devices, sitemaps] =
    await Promise.all([
      query(current, []),
      query(previous, []),
      query(current, ["date"]),
      query(current, ["page"]),
      query(previous, ["page"]),
      query(current, ["query"]),
      query(current, ["page", "query"], 5000),
      query(current, ["country"], 20),
      query(current, ["device"]),
      request(`${base}/sitemaps`, { token }),
    ]);
  return {
    site,
    current,
    previous,
    total: total[0],
    previousTotal: previousTotal[0],
    days,
    pages,
    previousPages,
    queries,
    pageQueries,
    countries,
    devices,
    sitemaps: sitemaps.sitemap ?? [],
  };
}

async function indexing(token) {
  const site = await findSearchConsoleSite(token);
  const response = await fetch(`${siteUrl}/sitemap.xml`);
  if (!response.ok) throw new Error(`Sitemap respondeu ${response.status}`);
  const urls = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const results = [];
  for (let index = 0; index < urls.length; index += 5) {
    const batch = urls.slice(index, index + 5).map(async (url) => {
      const { inspectionResult } = await request("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
        token,
        body: { inspectionUrl: url, siteUrl: site },
      });
      const { verdict, coverageState, lastCrawlTime, googleCanonical } = inspectionResult.indexStatusResult;
      return { url, verdict, coverageState, lastCrawlTime, googleCanonical };
    });
    results.push(...(await Promise.all(batch)));
  }
  return results;
}

async function analytics(token) {
  if (!propertyId) throw new Error("GA4_PROPERTY_ID não definido no .env");
  const { current, previous } = periods(1);
  const report = async (range, dimensions, metrics, limit = 500) => {
    const { rows = [] } = await request(
      `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
      {
        token,
        body: {
          dateRanges: [range],
          dimensions: dimensions.map((name) => ({ name })),
          metrics: metrics.map((name) => ({ name })),
          limit,
        },
      },
    );
    return rows.map(({ dimensionValues = [], metricValues }) => ({
      ...Object.fromEntries(dimensions.map((name, index) => [name, dimensionValues[index].value])),
      ...Object.fromEntries(metrics.map((name, index) => [name, Number(metricValues[index].value)])),
    }));
  };
  const overview = ["activeUsers", "sessions", "screenPageViews", "engagementRate", "averageSessionDuration"];
  const perPage = ["screenPageViews", "activeUsers", "userEngagementDuration"];
  const [total, previousTotal, pages, previousPages, channels, countries, events] = await Promise.all([
    report(current, [], overview),
    report(previous, [], overview),
    report(current, ["pagePath"], perPage),
    report(previous, ["pagePath"], perPage),
    report(current, ["sessionDefaultChannelGroup"], ["sessions", "engagementRate"]),
    report(current, ["country"], ["activeUsers"], 20),
    report(current, ["eventName"], ["eventCount"]),
  ]);
  return { current, previous, total: total[0], previousTotal: previousTotal[0], pages, previousPages, channels, countries, events };
}

async function measureSpeed(token, path, strategy) {
  const params = new URLSearchParams({ url: `${siteUrl}${path}?pagespeed`, strategy, locale: "pt-BR" });
  for (const category of SPEED_CATEGORIES) params.append("category", category);
  const url = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`;
  const { lighthouseResult, loadingExperience, originLoadingExperience } = await request(url, { token }).catch(() =>
    request(url, { token }),
  );
  const { audits, categories, finalDisplayedUrl } = lighthouseResult;
  const measuredPath = new URL(finalDisplayedUrl).pathname;
  if (measuredPath !== path) throw new Error(`Redirecionou para ${measuredPath}`);
  const failed = (category) =>
    categories[category].auditRefs
      .map(({ id }) => audits[id])
      .filter(({ score, scoreDisplayMode }) => score !== null && score < 0.9 && scoreDisplayMode !== "informative")
      .map(({ id, title, displayValue, metricSavings }) => ({ id, title, displayValue, metricSavings }));
  return {
    path,
    strategy,
    scores: Object.fromEntries(SPEED_CATEGORIES.map((id) => [id, Math.round(categories[id].score * 100)])),
    metrics: Object.fromEntries(
      Object.entries(SPEED_METRICS).map(([name, id]) => [name, Number(audits[id].numericValue.toFixed(3))]),
    ),
    failed: Object.fromEntries(SPEED_CATEGORIES.map((id) => [id, failed(id)])),
    realUsers: {
      page: loadingExperience?.origin_fallback ? null : (loadingExperience?.metrics ?? null),
      origin: originLoadingExperience?.metrics ?? null,
    },
  };
}

async function pageSpeed(token) {
  const queue = SPEED_PATHS.flatMap((path) => ["mobile", "desktop"].map((strategy) => ({ path, strategy })));
  const results = [];
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { path, strategy } = job;
      results.push(
        await measureSpeed(token, path, strategy).catch((error) => ({ path, strategy, error: error.message })),
      );
    }
  };
  await Promise.all(Array.from({ length: SPEED_CONCURRENCY }, worker));
  if (results.every(({ error }) => error)) throw new Error(results[0].error);
  results.sort(
    (a, b) => b.strategy.localeCompare(a.strategy) || SPEED_PATHS.indexOf(a.path) - SPEED_PATHS.indexOf(b.path),
  );
  console.table(
    results.map(({ path, strategy, scores, metrics, error }) => ({ path, strategy, ...scores, ...metrics, ...(error ? { error } : {}) })),
  );
  return results;
}

const token = await accessToken().catch((error) => fail(`Falha na autenticação: ${error.message}`));
const sources = { searchConsole, analytics, pageSpeed, ...(withIndexing ? { indexing } : {}) };
const snapshot = { collectedAt: new Date().toISOString() };
for (const [name, collect] of Object.entries(sources)) {
  try {
    snapshot[name] = await collect(token);
    console.log(`${name}: ok`);
  } catch (error) {
    snapshot[name] = { error: error.message };
    console.error(`${name}: ${error.message}`);
    process.exitCode = 1;
  }
}

await mkdir(`${root}.metrics`, { recursive: true });
const output = `${root}.metrics/${new Date().toISOString().slice(0, 10)}${withIndexing ? "-index" : ""}.json`;
await writeFile(output, JSON.stringify(snapshot, null, 2));
console.log(output);
