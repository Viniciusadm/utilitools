import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RelatedTools } from "@/components/related-tools";
import { ToolLayout } from "@/components/tool-layout";
import { ToolFaq } from "@/components/tool-faq";
import { INTL_LOCALE, useCopy, useLocale } from "@/lib/i18n";
import { divide, formatScaled } from "@/lib/remainder";

const pt = {
  title: "Calculadora de Resto",
  intro:
    "Calculadora de resto de divisão. Você pode informar o dividendo e o divisor para obter o resultado da divisão. O quociente e o resto aparecem enquanto você digita, junto com o resultado decimal, a fração mista, a prova real e o passo a passo da conta.",
  dividend: "Dividendo",
  divisor: "Divisor",
  dividendPlaceholder: "Ex: 10",
  divisorPlaceholder: "Ex: 3",
  result: "Resultado",
  quotient: "Quociente",
  remainder: "Resto",
  remainderPercent: "Porcentagem do resto",
  remainderWord: "resto",
  decimal: "Resultado decimal",
  mixed: "Fração mista",
  check: "Prova real",
  steps: "Passo a passo",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">O que é divisão?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          A divisão é uma operação matemática que serve para descobrir quantas vezes um número cabe dentro de outro. O número que será dividido é chamado de dividendo, e o número pelo qual ele será dividido é chamado de divisor.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Como funciona a divisão?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Ao dividir um número por outro, obtemos um resultado chamado quociente, que indica quantas vezes o divisor cabe no dividendo. Em alguns casos, a divisão não é exata, gerando um valor restante chamado resto.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Exemplo de divisão</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Por exemplo, ao dividir 10 por 3: 10 ÷ 3 = 3 com resto 1. Isso significa que o número 3 cabe três vezes dentro de 10, sobrando 1. O quociente é 3 e o resto é 1.
        </p>
      </section>
    </>
  ),
};

const en: typeof pt = {
  title: "Remainder Calculator",
  intro:
    "Division remainder calculator. Enter the dividend and the divisor to get the result of the division. The quotient and the remainder appear as you type, along with the decimal result, the mixed number, a check of the answer and the long division steps.",
  dividend: "Dividend",
  divisor: "Divisor",
  dividendPlaceholder: "e.g. 10",
  divisorPlaceholder: "e.g. 3",
  result: "Result",
  quotient: "Quotient",
  remainder: "Remainder",
  remainderPercent: "Remainder percentage",
  remainderWord: "remainder",
  decimal: "Decimal result",
  mixed: "Mixed number",
  check: "Check",
  steps: "Long division steps",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">What is division?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Division is a math operation that tells you how many times one number fits into another. The number being divided is called the dividend, and the number you divide by is called the divisor.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">How does division with remainder work?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          When you divide one number by another, the result is called the quotient, which shows how many whole times the divisor fits into the dividend. When the division is not exact, the amount left over is called the remainder.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Division example</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          For example, dividing 10 by 3: 10 ÷ 3 = 3 remainder 1. This means 3 fits into 10 three times, with 1 left over. The quotient is 3 and the remainder is 1.
        </p>
      </section>
    </>
  ),
};

export default function DivideRemainder() {
  const locale = useLocale();
  const copy = useCopy({ pt, en });
  const [dividend, setDividend] = useState("");
  const [divisor, setDivisor] = useState("");
  const result = divide(dividend, divisor, locale);

  const numberFormat = new Intl.NumberFormat(INTL_LOCALE[locale], { maximumFractionDigits: 6 });
  const percentFormat = new Intl.NumberFormat(INTL_LOCALE[locale], { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const renderResult = (division: NonNullable<typeof result>) => {
    const { scale, quotient, remainder, fraction, steps } = division;
    const show = (value: bigint) => formatScaled(value, scale, locale);
    const whole = (value: bigint) => formatScaled(value, 0, locale);
    const a = show(division.dividend);
    const b = show(division.divisor);
    const percent = Number(division.dividend) !== 0 ? (Number(remainder) / Number(division.dividend)) * 100 : 0;
    const values = [
      [copy.quotient, whole(quotient)],
      [copy.remainder, show(remainder)],
      ...(Math.abs(division.decimal) < 1e15 ? [[copy.decimal, numberFormat.format(division.decimal)]] : []),
      [copy.remainderPercent, `${percentFormat.format(percent)}%`],
      ...(fraction
        ? [[copy.mixed, `${quotient > 0 ? `${whole(quotient)} ` : ""}${whole(fraction.numerator)}/${whole(fraction.denominator)}`]]
        : []),
      [copy.check, `${b} × ${whole(quotient)} + ${show(remainder)} = ${a}`],
    ];

    return (
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-5 space-y-4 break-words">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{copy.result}</p>
          <p className="text-lg font-semibold font-mono text-foreground">
            {a} ÷ {b} = {whole(quotient)} {copy.remainderWord} {show(remainder)}
          </p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {values.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-semibold font-mono text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        {steps.length > 0 && (
          <div className="space-y-2 border-t border-primary/20 pt-4">
            <h2 className="text-sm font-semibold text-foreground">{copy.steps}</h2>
            <ol className="list-decimal list-inside space-y-1 text-sm font-mono text-muted-foreground">
              {steps.map((step, index) => (
                <li key={index}>
                  {whole(step.partial)} ÷ {b} = {whole(step.digit)} → {whole(step.partial)} − {whole(step.product)} = {whole(step.rest)}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    );
  };

  return (
    <ToolLayout title={copy.title} intro={copy.intro}>
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="field-dividend" className="text-sm font-medium text-foreground">{copy.dividend}</Label>
          <Input id="field-dividend"
            inputMode="decimal"
            value={dividend}
            onChange={(e) => setDividend(e.target.value)}
            placeholder={copy.dividendPlaceholder}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="field-divisor" className="text-sm font-medium text-foreground">{copy.divisor}</Label>
          <Input id="field-divisor"
            inputMode="decimal"
            value={divisor}
            onChange={(e) => setDivisor(e.target.value)}
            placeholder={copy.divisorPlaceholder}
          />
        </div>
      </div>

      <div aria-live="polite">{result && renderResult(result)}</div>

      <div className="space-y-8 border-t border-border pt-10">
        {copy.content}

        <ToolFaq toolId="calcular-resto" />

        <RelatedTools ids={["calcular-tres"]} />
      </div>
    </ToolLayout>
  );
}
