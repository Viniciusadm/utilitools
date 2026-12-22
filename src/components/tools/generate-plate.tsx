import { useId, useState } from "react";
import { DocumentGenerator } from "@/components/document-generator";
import { OptionToggle } from "@/components/option-toggle";
import { ToolSection } from "@/components/tool-section";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCopy } from "@/lib/i18n";
import { convertPlate, generatePlate } from "@/lib/plate";

const pt = {
  title: "Gerador de Placa de Carro",
  intro:
    "Gere placas de carro aleatórias no padrão Mercosul (ABC1D23) ou no modelo antigo (ABC-1234) para testes de sistemas de veículos, estacionamentos e seguradoras. Gere várias de uma vez e converta placas antigas para Mercosul.",
  resultLabel: "Placa(s) gerada(s)",
  modelLabel: "Modelo",
  mercosul: "Mercosul",
  old: "Antiga",
  converterTitle: "Converter placa antiga para Mercosul",
  converterLabel: "Placa",
  converterPlaceholder: "ABC-1234 ou ABC1C34",
  converterOld: (old: string, mercosul: string) => `A placa antiga ${old} fica ${mercosul} no padrão Mercosul.`,
  converterMercosul: (mercosul: string, old: string) => `A placa Mercosul ${mercosul} corresponde à antiga ${old}.`,
  converterInvalid: "Digite uma placa no formato ABC-1234 ou ABC1D23.",
  converterHint:
    "Na conversão, as letras e os números ficam iguais, menos o segundo número, que vira letra: 0 vira A, 1 vira B, e assim por diante até 9, que vira J.",
  content: (
    <>
      <ToolSection title="Como é a placa Mercosul">
        <p>
          A placa Mercosul, obrigatória no Brasil desde 2020 para veículos novos e sempre que a placa precisa ser trocada, como na mudança de município, tem 7 caracteres no
          formato <strong>LLLNLNN</strong>: três letras, um número, uma letra e dois números, como{" "}
          <strong className="font-mono">BRA2E19</strong>. Não tem hífen. A placa antiga, cinza, tinha três letras e
          quatro números separados por hífen, como <strong className="font-mono">ABC-1234</strong>.
        </p>
      </ToolSection>

      <ToolSection title="Tabela de conversão para Mercosul">
        <p>Para converter, troque o segundo número da placa antiga pela letra correspondente:</p>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {Array.from({ length: 10 }, (_, n) => (
            <div key={n} className="rounded-md border border-border bg-card px-2 py-1.5 text-center font-mono text-sm">
              <span className="text-muted-foreground">{n} = </span>
              <span className="font-semibold text-foreground">{"ABCDEFGHIJ"[n]}</span>
            </div>
          ))}
        </div>
        <p>
          Exemplo: <strong className="font-mono">ABC-1234</strong> vira <strong className="font-mono">ABC1C34</strong>,
          porque o 2 vira C.
        </p>
      </ToolSection>

      <ToolSection title="Para que usar um gerador de placas?">
        <ul>
          <li>Testar sistemas de estacionamento, pedágio, frota e locadoras</li>
          <li>Validar formulários de cadastro de veículos e cotação de seguro</li>
          <li>Popular bancos de dados de homologação junto com o RENAVAM</li>
        </ul>
        <p>
          <strong>Importante:</strong> as placas são geradas ao acaso e podem coincidir com veículos reais. Use apenas
          em ambientes de teste.
        </p>
      </ToolSection>
    </>
  ),
};

const en: typeof pt = {
  title: "Brazilian License Plate Generator",
  intro:
    "Generate random Brazilian license plates in the Mercosur format (ABC1D23) or the old format (ABC-1234) to test vehicle, parking and insurance systems. Generate many at once and convert old plates to Mercosur.",
  resultLabel: "Generated plate(s)",
  modelLabel: "Format",
  mercosul: "Mercosur",
  old: "Old",
  converterTitle: "Convert an old plate to Mercosur",
  converterLabel: "Plate",
  converterPlaceholder: "ABC-1234 or ABC1C34",
  converterOld: (old: string, mercosul: string) => `The old plate ${old} becomes ${mercosul} in the Mercosur format.`,
  converterMercosul: (mercosul: string, old: string) => `The Mercosur plate ${mercosul} matches the old plate ${old}.`,
  converterInvalid: "Type a plate in the ABC-1234 or ABC1D23 format.",
  converterHint:
    "In the conversion, letters and numbers stay the same except the second number, which becomes a letter: 0 becomes A, 1 becomes B, and so on up to 9, which becomes J.",
  content: (
    <>
      <ToolSection title="What a Mercosur plate looks like">
        <p>
          The Mercosur plate, mandatory in Brazil since 2020 for new vehicles and whenever a plate has to be replaced, such as when moving to another city, has 7 characters in the{" "}
          <strong>LLLNLNN</strong> pattern: three letters, a number, a letter and two numbers, such as{" "}
          <strong className="font-mono">BRA2E19</strong>. It has no hyphen. The old grey plate had three letters and
          four numbers separated by a hyphen, such as <strong className="font-mono">ABC-1234</strong>.
        </p>
      </ToolSection>

      <ToolSection title="Mercosur conversion table">
        <p>To convert, replace the second number of the old plate with the matching letter:</p>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {Array.from({ length: 10 }, (_, n) => (
            <div key={n} className="rounded-md border border-border bg-card px-2 py-1.5 text-center font-mono text-sm">
              <span className="text-muted-foreground">{n} = </span>
              <span className="font-semibold text-foreground">{"ABCDEFGHIJ"[n]}</span>
            </div>
          ))}
        </div>
        <p>
          Example: <strong className="font-mono">ABC-1234</strong> becomes{" "}
          <strong className="font-mono">ABC1C34</strong>, because 2 becomes C.
        </p>
      </ToolSection>

      <ToolSection title="Why use a license plate generator?">
        <ul>
          <li>Test parking, toll, fleet and car rental systems</li>
          <li>Validate vehicle sign-up and insurance quote forms</li>
          <li>Seed test databases together with a RENAVAM number</li>
        </ul>
        <p>
          <strong>Important:</strong> plates are generated at random and may match real vehicles. Use them only in test
          environments.
        </p>
      </ToolSection>
    </>
  ),
};

function PlateConverter({ copy }: { copy: typeof pt }) {
  const id = useId();
  const [value, setValue] = useState("");
  const result = value.trim() ? convertPlate(value) : null;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">{copy.converterTitle}</h2>
      <div className="space-y-2 sm:w-80">
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {copy.converterLabel}
        </Label>
        <Input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase().slice(0, 8))}
          placeholder={copy.converterPlaceholder}
          className="font-mono"
          autoCapitalize="characters"
        />
      </div>
      <p aria-live="polite" className="min-h-6 text-[15px] text-foreground">
        {value.trim() &&
          (result
            ? result.kind === "old"
              ? copy.converterOld(result.old, result.mercosul)
              : copy.converterMercosul(result.mercosul, result.old)
            : copy.converterInvalid)}
      </p>
      <p className="text-[15px] leading-7 text-muted-foreground">{copy.converterHint}</p>
    </section>
  );
}

export default function GeneratePlate() {
  const copy = useCopy({ pt, en });
  const [mercosul, setMercosul] = useState(true);

  return (
    <DocumentGenerator
      title={copy.title}
      intro={copy.intro}
      resultLabel={copy.resultLabel}
      generate={(punctuated) => generatePlate(mercosul, punctuated)}
      supportsPunctuation={!mercosul}
      extraControls={
        <OptionToggle
          label={copy.modelLabel}
          value={mercosul}
          onChange={setMercosul}
          trueLabel={copy.mercosul}
          falseLabel={copy.old}
        />
      }
      toolId="gerar-placa"
      related={["gerar-renavam", "validar-renavam", "gerar-cnh", "gerar-cpf"]}
    >
      <PlateConverter copy={copy} />
      {copy.content}
    </DocumentGenerator>
  );
}
