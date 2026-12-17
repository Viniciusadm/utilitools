import { useEffect, useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/form-field";
import { OptionToggle } from "@/components/option-toggle";
import { RelatedTools } from "@/components/related-tools";
import { ToolLayout } from "@/components/tool-layout";
import { ToolFaq } from "@/components/tool-faq";
import { ToolLink } from "@/components/tool-link";
import { dateDifference } from "@/lib/date-diff";
import { DATE_FNS_LOCALE } from "@/lib/date-locale";
import { INTL_LOCALE, useCopy, useLocale } from "@/lib/i18n";

const ISO_DATE = "yyyy-MM-dd";
const QUICK_DAYS = [15, 30, 45, 60, 90];
const MAX_DAYS = 365 * 1000;

function parseDateInput(value: string) {
  if (!value) return null;
  const date = parseISO(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const pt = {
  title: "Contador de Dias e Calculadora de Datas",
  intro:
    "Conte quantos dias existem entre duas datas ou descubra que dia será daqui a 30, 45 ou 90 dias corridos. A data inicial já vem preenchida com hoje e o resultado aparece na hora, também em semanas, meses e anos.",
  modeLabel: "O que você quer calcular?",
  countMode: "Dias entre datas",
  addMode: "Somar dias a uma data",
  startDate: "Data inicial",
  endDate: "Data final",
  amount: "Quantidade de dias",
  quickLabel: "Atalhos (dias)",
  quickDays: (n: number) => `${n} dias`,
  pickEndDate: "Escolha a data final",
  dayCount: "Dias corridos",
  days: (count: string, n: number) => `${count} ${n === 1 ? "dia" : "dias"}`,
  weeks: (w: number, d: number) =>
    [w && `${w} ${w === 1 ? "semana" : "semanas"}`, d && `${d} ${d === 1 ? "dia" : "dias"}`].filter(Boolean).join(" e ") || "0 dias",
  ymd: (y: number, m: number, d: number) =>
    [y && `${y} ${y === 1 ? "ano" : "anos"}`, m && `${m} ${m === 1 ? "mês" : "meses"}`, (d || (!y && !m)) && `${d} ${d === 1 ? "dia" : "dias"}`]
      .filter(Boolean)
      .join(", ")
      .replace(/, ([^,]*)$/, " e $1"),
  inWeeks: "Em semanas",
  inMonths: "Em anos, meses e dias",
  backwardsNote: "A data final é anterior à inicial.",
  resultDate: "Data resultante",
  resultSummary: (n: string, from: string, back: boolean) => `${n} ${back ? "antes de" : "depois de"} ${from}`,
  dateFormat: "dd/MM/yyyy",
  longDateFormat: "EEEE, dd/MM/yyyy",
  invalidAmount: "Informe um número inteiro de dias. Use um número negativo para contar para trás.",
  businessHint: "Precisa descontar fins de semana e feriados? Use o",
  businessLink: "calculador de dias úteis",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Como usar o contador de dias</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Em <strong className="text-foreground">Dias entre datas</strong>, escolha a data final: a inicial já vem com hoje. Em <strong className="text-foreground">Somar dias a uma data</strong>, digite a quantidade de dias ou toque em um atalho para ver que dia será daqui a 15, 30, 45, 60 ou 90 dias corridos. Para contar para trás, use um número negativo, como -30.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Como funciona o cálculo de dias?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          O cálculo é feito considerando a diferença entre uma data inicial e uma data final. O resultado mostra quantos dias existem entre essas duas datas, sem contar o dia inicial: é a quantidade de dias que você soma à data inicial para chegar à final.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Como calcular dias entre duas datas</h2>
        <ol className="text-[15px] leading-7 text-muted-foreground list-decimal list-inside space-y-2">
          <li><strong className="text-foreground">Escolha a data inicial</strong> — Defina o ponto de partida do cálculo.</li>
          <li><strong className="text-foreground">Escolha a data final</strong> — Defina até onde deseja contar os dias.</li>
          <li><strong className="text-foreground">Calcule a diferença</strong> — Subtraia a data inicial da data final para obter o total de dias.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Exemplo de contagem de dias</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          De 12/03/2026 a 19/03/2026 são <strong className="text-foreground font-mono">7 dias</strong>. E 30 dias corridos a partir de 17/12/2026 caem em <strong className="text-foreground font-mono">16/01/2027</strong>, um sábado.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Quando usar um contador de dias?</h2>
        <ul className="text-[15px] leading-7 text-muted-foreground list-disc list-inside space-y-1">
          <li>Calcular prazos em dias corridos, como 30 ou 90 dias</li>
          <li>Contar dias entre eventos</li>
          <li>Planejar viagens</li>
          <li>Controlar períodos de tempo</li>
        </ul>
      </section>
    </>
  ),
};

const en: typeof pt = {
  title: "Days Between Dates and Date Calculator",
  intro:
    "Count how many days there are between two dates or find out what the date will be 30, 45 or 90 days from now. The start date is already set to today and the result appears instantly, also in weeks, months and years.",
  modeLabel: "What do you want to calculate?",
  countMode: "Days between dates",
  addMode: "Add days to a date",
  startDate: "Start date",
  endDate: "End date",
  amount: "Number of days",
  quickLabel: "Shortcuts (days)",
  quickDays: (n: number) => `${n} days`,
  pickEndDate: "Pick the end date",
  dayCount: "Calendar days",
  days: (count: string, n: number) => `${count} ${n === 1 ? "day" : "days"}`,
  weeks: (w: number, d: number) =>
    [w && `${w} ${w === 1 ? "week" : "weeks"}`, d && `${d} ${d === 1 ? "day" : "days"}`].filter(Boolean).join(" and ") || "0 days",
  ymd: (y: number, m: number, d: number) =>
    [y && `${y} ${y === 1 ? "year" : "years"}`, m && `${m} ${m === 1 ? "month" : "months"}`, (d || (!y && !m)) && `${d} ${d === 1 ? "day" : "days"}`]
      .filter(Boolean)
      .join(", ")
      .replace(/, ([^,]*)$/, " and $1"),
  inWeeks: "In weeks",
  inMonths: "In years, months and days",
  backwardsNote: "The end date is before the start date.",
  resultDate: "Resulting date",
  resultSummary: (n: string, from: string, back: boolean) => `${n} ${back ? "before" : "after"} ${from}`,
  dateFormat: "MM/dd/yyyy",
  longDateFormat: "EEEE, MM/dd/yyyy",
  invalidAmount: "Enter a whole number of days. Use a negative number to count backward.",
  businessHint: "Need to skip weekends and holidays? Use the",
  businessLink: "business days calculator",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">How to use the day counter</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          In <strong className="text-foreground">Days between dates</strong>, pick the end date: the start date is already set to today. In <strong className="text-foreground">Add days to a date</strong>, type the number of days or tap a shortcut to see the date 15, 30, 45, 60 or 90 days from now. To count backward, use a negative number, such as -30.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">How are the days counted?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          The calculation takes the difference between a start date and an end date. The result shows how many days there are between the two dates. The start date itself is not counted, so the result is the number of days you need to add to the start date to reach the end date.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">How to calculate the days between two dates</h2>
        <ol className="text-[15px] leading-7 text-muted-foreground list-decimal list-inside space-y-2">
          <li><strong className="text-foreground">Pick the start date</strong> — Set the starting point of the count.</li>
          <li><strong className="text-foreground">Pick the end date</strong> — Set the date you want to count up to.</li>
          <li><strong className="text-foreground">Calculate the difference</strong> — Subtract the start date from the end date to get the total number of days.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Day count example</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          From March 12, 2026 to March 19, 2026 there are <strong className="text-foreground font-mono">7 days</strong>. And 30 days after December 17, 2026 is <strong className="text-foreground font-mono">January 16, 2027</strong>, a Saturday.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">When to use a day counter</h2>
        <ul className="text-[15px] leading-7 text-muted-foreground list-disc list-inside space-y-1">
          <li>Calculate deadlines in calendar days, such as 30 or 90 days</li>
          <li>Count the days between events</li>
          <li>Plan trips and vacations</li>
          <li>Track periods of time</li>
        </ul>
      </section>
    </>
  ),
};

export default function CountDays() {
  const locale = useLocale();
  const copy = useCopy({ pt, en });
  const dateLocale = DATE_FNS_LOCALE[locale];
  const numberFormat = new Intl.NumberFormat(INTL_LOCALE[locale]);
  const [countMode, setCountMode] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [amount, setAmount] = useState("30");

  useEffect(() => {
    setStartDate(format(new Date(), ISO_DATE));
  }, []);

  const start = parseDateInput(startDate);
  const end = parseDateInput(endDate);
  const amountValue = Number(amount);
  const validAmount = amount.trim() !== "" && Number.isInteger(amountValue) && Math.abs(amountValue) <= MAX_DAYS;
  const difference = countMode && start && end ? dateDifference(start, end) : null;
  const resultDate = !countMode && start && validAmount ? addDays(start, amountValue) : null;
  const daysText = (n: number) => copy.days(numberFormat.format(n), n);

  return (
    <ToolLayout title={copy.title} intro={copy.intro}>
      <div className="rounded-lg border border-border bg-card p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-xs">
        <OptionToggle
          label={copy.modeLabel}
          value={countMode}
          onChange={setCountMode}
          trueLabel={copy.countMode}
          falseLabel={copy.addMode}
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <Field label={copy.startDate}>
            {(id) => <Input id={id} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />}
          </Field>
          {countMode ? (
            <Field label={copy.endDate}>
              {(id) => <Input id={id} type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />}
            </Field>
          ) : (
            <Field label={copy.amount}>
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              )}
            </Field>
          )}
        </div>
        {!countMode && (
          <div role="group" aria-labelledby="quick-days-label" className="space-y-2">
            <span id="quick-days-label" className="block text-sm font-medium leading-none text-foreground">
              {copy.quickLabel}
            </span>
            <div className="grid grid-cols-5 gap-2 sm:max-w-md">
              {QUICK_DAYS.map((n) => (
                <Button
                  key={n}
                  size="sm"
                  variant={amountValue === n ? "default" : "secondary"}
                  aria-pressed={amountValue === n}
                  aria-label={copy.quickDays(n)}
                  onClick={() => setAmount(String(n))}
                >
                  {n}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {countMode ? (
        <div className="space-y-3" aria-live="polite">
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 md:p-5">
            <p className="text-sm font-medium text-muted-foreground">{copy.dayCount}</p>
            <p className="mt-1 min-h-8 text-2xl font-semibold font-mono text-foreground">
              {difference ? daysText(difference.totalDays) : <span className="text-base font-sans font-normal text-muted-foreground">{copy.pickEndDate}</span>}
            </p>
            {difference?.backwards && <p className="mt-1 text-sm text-muted-foreground">{copy.backwardsNote}</p>}
          </div>
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <dt className="text-xs font-medium text-muted-foreground">{copy.inWeeks}</dt>
              <dd className="mt-1 min-h-6 font-semibold text-foreground">{difference ? copy.weeks(difference.weeks, difference.weekDays) : "—"}</dd>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <dt className="text-xs font-medium text-muted-foreground">{copy.inMonths}</dt>
              <dd className="mt-1 min-h-6 font-semibold text-foreground">
                {difference ? copy.ymd(difference.years, difference.months, difference.days) : "—"}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 md:p-5" aria-live="polite">
          <p className="text-sm font-medium text-muted-foreground">{copy.resultDate}</p>
          <p className="mt-1 min-h-8 text-2xl font-semibold text-foreground first-letter:uppercase">
            {resultDate ? (
              format(resultDate, copy.longDateFormat, { locale: dateLocale })
            ) : validAmount ? (
              "—"
            ) : (
              <span className="block text-sm font-normal text-destructive">{copy.invalidAmount}</span>
            )}
          </p>
          {resultDate && start && (
            <p className="mt-1 text-sm text-muted-foreground">
              {copy.resultSummary(daysText(Math.abs(amountValue)), format(start, copy.dateFormat), amountValue < 0)}
            </p>
          )}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        {copy.businessHint}{" "}
        <ToolLink id="calcular-dias-uteis" className="text-primary underline underline-offset-2">
          {copy.businessLink}
        </ToolLink>
        .
      </p>

      <div className="space-y-8 border-t border-border pt-10">
        {copy.content}

        <ToolFaq toolId="contar-dias" />

        <RelatedTools ids={["calcular-dias-uteis", "calcular-idade", "calculadora-de-porcentagem", "calcular-tres"]} />
      </div>
    </ToolLayout>
  );
}
