import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { spellOutPortuguese, type SpellOutError, type SpellOutMode, type SpellOutResult } from "@/lib/extenso";
import { spellOutEnglish } from "@/lib/number-to-words-en";
import { Copy } from "lucide-react";
import { ToolLayout } from "@/components/tool-layout";
import { ToolFaq } from "@/components/tool-faq";
import { RelatedTools } from "@/components/related-tools";
import { useUiCopy } from "@/i18n/ui";
import { useCopy } from "@/lib/i18n";

type SpellOutCopy = {
  spellOut: (input: string, mode: SpellOutMode) => SpellOutResult;
  modeLabel: string;
  modes: Record<SpellOutMode, string>;
  examples: { title: string; items: [string, SpellOutMode][] };
  errors: Record<SpellOutError, string>;
  title: string;
  intro: string;
  inputLabel: string;
  placeholder: string;
  copy: string;
  result: string;
  content: ReactNode;
};

const pt: SpellOutCopy = {
  spellOut: spellOutPortuguese,
  modeLabel: "Escrever como",
  modes: { number: "Número", currency: "Valor em reais" },
  examples: {
    title: "Exemplos de números e valores por extenso",
    items: [
      ...["11", "16", "50", "100", "101", "125", "150", "200", "500", "1.000", "1.001", "1.500", "2.000", "10.000", "100.000", "1.000.000"].map(
        (value): [string, SpellOutMode] => [value, "number"],
      ),
      ["1,00", "currency"],
      ["250,50", "currency"],
      ["1.300,00", "currency"],
      ["1.000.000,00", "currency"],
    ],
  },
  errors: {
    invalid: "Número inválido. Use ponto para os milhares e vírgula para os decimais, como em 1.234,56.",
    tooLarge: "Número muito grande (máximo: quatrilhões)",
    tooManyDecimals: "Casas decimais demais: até 2 em reais e até 3 em números.",
  },
  title: "Número por Extenso",
  intro:
    "Escreva números e valores em reais por extenso. O texto aparece enquanto você digita, pronto para copiar em cheques, recibos, contratos e trabalhos acadêmicos.",
  inputLabel: "Número ou valor",
  placeholder: "Ex: 1.234,56",
  copy: "Copiar",
  result: "Resultado",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">O que é número por extenso?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Escrever um número por extenso significa representá-lo utilizando palavras em vez de algarismos.
          Por exemplo, o número 123 pode ser escrito como "cento e vinte e três".
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Como escrever números por extenso</h2>
        <ol className="text-[15px] leading-7 text-muted-foreground list-decimal list-inside space-y-1">
          <li>Escolha <strong className="text-foreground">Número</strong> ou <strong className="text-foreground">Valor em reais</strong>.</li>
          <li>Digite, usando vírgula para os decimais ou centavos.</li>
          <li>Confira o texto, que aparece na hora.</li>
          <li>Clique em <strong className="text-foreground">Copiar</strong>.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Regras básicas de números por extenso</h2>
        <ul className="text-[15px] leading-7 text-muted-foreground list-disc list-inside space-y-1">
          <li><strong className="text-foreground">Números até dez:</strong> geralmente escritos por extenso, como "um", "dois", "três".</li>
          <li><strong className="text-foreground">Dezenas e centenas:</strong> utiliza-se "e" para ligar os termos, como "duzentos e cinquenta".</li>
          <li><strong className="text-foreground">Milhares e milhões:</strong> seguem estrutura organizada, como "dois mil", "um milhão".</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Para que usar números por extenso?</h2>
        <ul className="text-[15px] leading-7 text-muted-foreground list-disc list-inside space-y-1">
          <li>Preenchimento de cheques</li>
          <li>Documentos oficiais</li>
          <li>Contratos</li>
          <li>Trabalhos acadêmicos</li>
          <li>Evitar erros ou fraudes em valores</li>
        </ul>
      </section>

      <div className="rounded-lg border border-border bg-muted/60 p-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">DICA:</strong> Sempre revise a escrita por extenso em documentos importantes,
          especialmente em valores financeiros, para evitar inconsistências.
        </p>
      </div>
    </>
  ),
};

const en: SpellOutCopy = {
  spellOut: spellOutEnglish,
  modeLabel: "Write as",
  modes: { number: "Number", currency: "Dollar amount" },
  examples: {
    title: "Examples of numbers and amounts in words",
    items: [
      ...["11", "16", "50", "100", "101", "125", "150", "200", "500", "1,000", "1,001", "1,500", "2,000", "10,000", "100,000", "1,000,000"].map(
        (value): [string, SpellOutMode] => [value, "number"],
      ),
      ["1.00", "currency"],
      ["250.50", "currency"],
      ["1,300.00", "currency"],
      ["1,000,000.00", "currency"],
    ],
  },
  errors: {
    invalid: "Invalid number. Use commas for thousands and a period for decimals, as in 1,234.56.",
    tooLarge: "Number too large (maximum: quadrillions)",
    tooManyDecimals: "Too many decimal places: up to 2 for dollars and 3 for numbers.",
  },
  title: "Number to Words Converter",
  intro:
    "Write numbers and dollar amounts in words. The text appears as you type, ready to copy into checks, invoices, contracts and academic work.",
  inputLabel: "Number or amount",
  placeholder: "e.g. 1,234.56",
  copy: "Copy",
  result: "Result",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">What does writing a number in words mean?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Writing a number in words means representing it with words instead of digits. For example, the number 123 is
          written as "one hundred twenty-three", and 1,200,000 as "one million two hundred thousand".
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">How to convert a number to words</h2>
        <ol className="text-[15px] leading-7 text-muted-foreground list-decimal list-inside space-y-1">
          <li>Choose <strong className="text-foreground">Number</strong> or <strong className="text-foreground">Dollar amount</strong>.</li>
          <li>Type it, using a period for decimals or cents.</li>
          <li>Check the text, which appears right away.</li>
          <li>Click <strong className="text-foreground">Copy</strong>.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Rules for writing numbers in words in English</h2>
        <ul className="text-[15px] leading-7 text-muted-foreground list-disc list-inside space-y-1">
          <li><strong className="text-foreground">Hyphens:</strong> compound numbers from 21 to 99 take a hyphen, as in "twenty-one" or "ninety-nine".</li>
          <li><strong className="text-foreground">No plural scales:</strong> "hundred", "thousand" and "million" stay singular after a number: "two hundred", "five million".</li>
          <li><strong className="text-foreground">"And" is optional:</strong> American English usually writes "one hundred twenty-three", while British English adds "and": "one hundred and twenty-three".</li>
          <li><strong className="text-foreground">No commas needed:</strong> groups are simply written in order, from the largest to the smallest, as in "three thousand four hundred five".</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">When to write numbers in words</h2>
        <ul className="text-[15px] leading-7 text-muted-foreground list-disc list-inside space-y-1">
          <li>Writing checks (cheques), where the amount must appear in words</li>
          <li>Invoices, receipts and promissory notes</li>
          <li>Contracts and legal documents</li>
          <li>Academic and formal writing</li>
          <li>Preventing mistakes or fraud in amounts</li>
        </ul>
      </section>

      <div className="rounded-lg border border-border bg-muted/60 p-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">TIP:</strong> Always double-check the amount in words on important documents,
          especially financial ones, to avoid inconsistencies.
        </p>
      </div>
    </>
  ),
};

export default function NumbersSpellOut() {
  const copy = useCopy({ pt, en });
  const uiCopy = useUiCopy();
  const [numberInput, setNumberInput] = useState("");
  const [mode, setMode] = useState<SpellOutMode>("number");

  const result = numberInput.trim() ? copy.spellOut(numberInput, mode) : null;
  const output = result && "words" in result ? result.words : "";

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    toast({ title: uiCopy.copied });
  };

  return (
    <ToolLayout title={copy.title} intro={copy.intro}>
      <div role="group" aria-label={copy.modeLabel} className="flex gap-2">
        {(["number", "currency"] as const).map((option) => (
          <Button
            key={option}
            variant={mode === option ? "default" : "secondary"}
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
          >
            {copy.modes[option]}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="field-input-label" className="text-sm font-medium text-foreground">{copy.inputLabel}</Label>
        <Input id="field-input-label"
          type="text"
          inputMode="decimal"
          placeholder={copy.placeholder}
          value={numberInput}
          onChange={(e) => setNumberInput(e.target.value)}
        />
      </div>

      <div aria-live="polite" className="min-h-28 rounded-lg border border-primary/20 bg-primary/5 p-5">
        <p className="text-sm font-medium text-muted-foreground mb-2">{copy.result}</p>
        <p className="text-lg text-foreground font-semibold break-words">
          {result ? ("words" in result ? result.words : copy.errors[result.error]) : "—"}
        </p>
      </div>

      <Button variant="secondary" onClick={handleCopy} disabled={!output} className="gap-2">
        <Copy className="h-4 w-4" /> {copy.copy}
      </Button>

      <div className="space-y-8 border-t border-border pt-10">
        {copy.content}

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">{copy.examples.title}</h2>
          <dl className="divide-y divide-border text-[15px] leading-7">
            {copy.examples.items.map(([value, itemMode]) => {
              const example = copy.spellOut(value, itemMode);
              return (
                <div key={value} className="grid grid-cols-[7.5rem_1fr] gap-3 py-1">
                  <dt className="font-medium text-foreground">{value}</dt>
                  <dd className="min-w-0 break-words text-muted-foreground">{"words" in example && example.words}</dd>
                </div>
              );
            })}
          </dl>
        </section>

        <ToolFaq toolId="numeros-por-extenso" />

        <RelatedTools ids={["gerar-cpf", "gerar-cnpj", "gerar-numeros", "converter-numeros", "gerar-lorem"]} />
      </div>
    </ToolLayout>
  );
}
