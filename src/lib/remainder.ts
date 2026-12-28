import { normalizeDecimal } from "@/lib/percentage";
import type { Locale } from "@/lib/i18n";

const MAX_LENGTH = 30;
const MAX_STEP_DIGITS = 20;
const ZERO = BigInt(0);
const TEN = BigInt(10);

export type LongDivisionStep = {
  partial: bigint;
  digit: bigint;
  product: bigint;
  rest: bigint;
};

export type Division = {
  dividend: bigint;
  divisor: bigint;
  scale: number;
  quotient: bigint;
  remainder: bigint;
  decimal: number;
  fraction: { numerator: bigint; denominator: bigint } | null;
  steps: LongDivisionStep[];
};

function readNumber(value: string, locale: Locale) {
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(normalizeDecimal(value, locale).trim());
  if (!match) return null;
  const [, sign, integer, decimals = ""] = match;
  if (integer + decimals === "" || integer.length + decimals.length > MAX_LENGTH) return null;
  return { sign, integer, decimals: decimals.replace(/0+$/, "") };
}

const greatestCommonDivisor = (a: bigint, b: bigint): bigint => (b === ZERO ? a : greatestCommonDivisor(b, a % b));

function longDivision(dividend: bigint, divisor: bigint) {
  const digits = dividend.toString();
  if (digits.length > MAX_STEP_DIGITS || dividend < divisor) return [];
  const steps: LongDivisionStep[] = [];
  let rest = ZERO;
  for (const char of digits) {
    const partial = rest * TEN + BigInt(char);
    const digit = partial / divisor;
    const product = digit * divisor;
    rest = partial - product;
    if (digit > ZERO || steps.length > 0) steps.push({ partial, digit, product, rest });
  }
  return steps;
}

export function divide(dividendText: string, divisorText: string, locale: Locale): Division | null {
  const a = readNumber(dividendText, locale);
  const b = readNumber(divisorText, locale);
  if (!a || !b) return null;
  const scale = Math.max(a.decimals.length, b.decimals.length);
  const scaled = (n: typeof a) => BigInt(n.sign + (n.integer + n.decimals.padEnd(scale, "0") || "0"));
  const dividend = scaled(a);
  const divisor = scaled(b);
  if (divisor === ZERO) return null;
  const remainder = dividend % divisor;
  const positiveIntegers = scale === 0 && dividend > ZERO && divisor > ZERO;
  const common = positiveIntegers ? greatestCommonDivisor(remainder, divisor) : ZERO;
  return {
    dividend,
    divisor,
    scale,
    quotient: dividend / divisor,
    remainder,
    decimal: Number(dividend) / Number(divisor),
    fraction: positiveIntegers && remainder !== ZERO ? { numerator: remainder / common, denominator: divisor / common } : null,
    steps: positiveIntegers ? longDivision(dividend, divisor) : [],
  };
}

export function formatScaled(value: bigint, scale: number, locale: Locale) {
  const negative = value < ZERO;
  const digits = (negative ? -value : value).toString().padStart(scale + 1, "0");
  const integer = BigInt(digits.slice(0, digits.length - scale));
  const decimals = digits.slice(digits.length - scale).slice(0, scale).replace(/0+$/, "");
  const grouped = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US").format(integer);
  const separator = locale === "pt" ? "," : ".";
  return `${negative ? "-" : ""}${grouped}${decimals ? separator + decimals : ""}`;
}
