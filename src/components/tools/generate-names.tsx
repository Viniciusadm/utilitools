import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Field } from "@/components/form-field";
import { toast } from "@/hooks/use-toast";
import { RelatedTools } from "@/components/related-tools";
import { ToolLayout } from "@/components/tool-layout";
import { ToolFaq } from "@/components/tool-faq";
import { useUiCopy } from "@/i18n/ui";
import { formatCPF, generateCPF } from "@/lib/cpf";
import { INTL_LOCALE, useCopy, useLocale } from "@/lib/i18n";
import { secureRandomInt } from "@/lib/random";

const maleFirstNames = [
  "João", "Pedro", "Lucas", "Gabriel", "Rafael", "Carlos", "Fernando", "André",
  "Marcos", "Bruno", "Diego", "Thiago", "Matheus", "Gustavo", "Leonardo",
  "Ricardo", "Eduardo", "Felipe", "Rodrigo", "Daniel", "Henrique", "Vitor",
  "Paulo", "Antônio", "José", "Miguel", "Arthur", "Bernardo", "Heitor", "Enzo",
  "Davi", "Samuel", "Lorenzo", "Theo", "Benício", "Murilo", "Caio", "Vinícius",
  "Otávio", "Igor", "Renato", "Sérgio", "Márcio", "Luiz", "Francisco", "Raimundo",
  "Fábio", "Alexandre", "Guilherme", "Nicolas",
];

const femaleFirstNames = [
  "Maria", "Ana", "Juliana", "Fernanda", "Camila", "Larissa", "Beatriz",
  "Amanda", "Carolina", "Patrícia", "Gabriela", "Mariana", "Isabela", "Letícia",
  "Aline", "Vanessa", "Bruna", "Natália", "Raquel", "Tatiana", "Helena",
  "Valentina", "Laura", "Alice", "Sophia", "Lívia", "Cecília", "Manuela",
  "Júlia", "Luísa", "Heloísa", "Lorena", "Clara", "Yasmin", "Rafaela", "Débora",
  "Priscila", "Simone", "Sandra", "Adriana", "Cláudia", "Renata", "Bianca",
  "Daniela", "Eduarda", "Francisca", "Antônia", "Joana", "Vitória", "Lara",
];

const lastNames = [
  "Silva", "Santos", "Oliveira", "Souza", "Pereira", "Costa", "Rodrigues",
  "Almeida", "Nascimento", "Lima", "Araújo", "Fernandes", "Carvalho", "Gomes",
  "Martins", "Rocha", "Ribeiro", "Barros", "Freitas", "Moreira", "Barbosa",
  "Cardoso", "Mendes", "Cavalcanti", "Monteiro", "Teixeira", "Vieira", "Nunes",
  "Campos", "Pinto", "Ferreira", "Alves", "Ramos", "Dias", "Castro", "Correia",
  "Azevedo", "Batista", "Duarte", "Machado", "Moura", "Melo", "Lopes", "Reis",
  "Farias", "Andrade", "Brito", "Siqueira", "Macedo", "Queiroz",
];

type Gender = "male" | "female" | "any";

type Person = {
  name: string;
  cpf: string;
  birthDate: Date;
  age: number;
  email: string;
};

const MAX_QUANTITY = 50;
const PLACEHOLDER_NAME = "Maria Silva Santos";

function pickRandom<T>(arr: readonly T[]): T {
  return arr[secureRandomInt(arr.length)];
}

function emailPart(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function generatePerson(gender: Gender, today: Date): Person {
  const female = gender === "any" ? secureRandomInt(2) === 1 : gender === "female";
  const first = pickRandom(female ? femaleFirstNames : maleFirstNames);
  const last1 = pickRandom(lastNames);
  let last2 = pickRandom(lastNames);
  while (last2 === last1) last2 = pickRandom(lastNames);
  const age = 18 + secureRandomInt(53);
  const birthDate = new Date(today.getFullYear() - age - 1, today.getMonth(), today.getDate() + 1 + secureRandomInt(365));
  const realAge =
    today.getFullYear() -
    birthDate.getFullYear() -
    (today < new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate()) ? 1 : 0);
  return {
    name: `${first} ${last1} ${last2}`,
    cpf: formatCPF(generateCPF(), true),
    birthDate,
    age: realAge,
    email: `${emailPart(first)}.${emailPart(last2)}${secureRandomInt(100)}@example.com`,
  };
}

const pt = {
  title: "Gerador de Nomes e Pessoas",
  intro:
    "Gere nomes completos brasileiros aleatórios, um ou vários de uma vez. Ative os dados completos para gerar pessoas fictícias com CPF válido, data de nascimento, idade e e-mail, prontas para testes e cadastros de exemplo.",
  genderLabel: "Sexo",
  any: "Ambos",
  male: "Masculino",
  female: "Feminino",
  quantity: "Quantidade",
  details: "Dados completos (CPF, nascimento e e-mail)",
  birthDate: "Nascimento",
  years: (n: number) => `${n} anos`,
  generate: "Gerar",
  copy: "Copiar",
  generatedName: "Nome gerado",
  generatedNames: "Nomes gerados",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Como usar o gerador de nomes</h2>
        <ol className="text-[15px] leading-7 text-muted-foreground list-decimal list-inside space-y-1">
          <li>Escolha o sexo (masculino, feminino ou ambos) e quantos nomes quer gerar, até 50.</li>
          <li>Ative <strong className="text-foreground">Dados completos</strong> se precisar de CPF, data de nascimento e e-mail.</li>
          <li>Clique em <strong className="text-foreground">Gerar</strong>.</li>
          <li>Clique em <strong className="text-foreground">Copiar</strong>. Com dados completos, cada campo é separado por tabulação e pode ser colado direto numa planilha.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Para que usar um gerador de nomes?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Um gerador de nomes é útil para diversas situações, como testes de sistemas, criação de
          usuários fictícios, desenvolvimento de jogos, escrita de histórias ou qualquer contexto
          onde você precise de nomes aleatórios realistas.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Gerador de pessoas fictícias</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Com os dados completos ativados, cada nome vem com um CPF que passa na validação, uma data de nascimento de
          alguém entre 18 e 70 anos e um e-mail no domínio example.com, reservado para exemplos e que não entrega
          mensagens para ninguém. É o suficiente para preencher cadastros de teste sem usar dados de pessoas reais.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Gerador de nomes aleatórios</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Os nomes gerados são combinados automaticamente para simular nomes reais, facilitando o
          uso em ambientes de teste ou criação de conteúdo sem precisar inventar manualmente.
        </p>
      </section>

      <div className="rounded-lg border border-border bg-muted/60 p-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">NOTA:</strong> Os nomes gerados são fictícios e devem ser usados apenas para fins
          de teste, desenvolvimento ou entretenimento.
        </p>
      </div>
    </>
  ),
};

const en: typeof pt = {
  title: "Brazilian Name and Fake Person Generator",
  intro:
    "Generate random, realistic Brazilian full names, one or many at a time. Turn on full details to create fake Brazilian people with a valid CPF, date of birth, age and email, ready for test data and mock accounts.",
  genderLabel: "Gender",
  any: "Both",
  male: "Male",
  female: "Female",
  quantity: "Quantity",
  details: "Full details (CPF, date of birth and email)",
  birthDate: "Born",
  years: (n: number) => `${n} years old`,
  generate: "Generate",
  copy: "Copy",
  generatedName: "Generated name",
  generatedNames: "Generated names",
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">How to use the name generator</h2>
        <ol className="text-[15px] leading-7 text-muted-foreground list-decimal list-inside space-y-1">
          <li>Choose the gender (male, female or both) and how many names you need, up to 50.</li>
          <li>Turn on <strong className="text-foreground">Full details</strong> if you also need a CPF, date of birth and email.</li>
          <li>Click <strong className="text-foreground">Generate</strong>.</li>
          <li>Click <strong className="text-foreground">Copy</strong>. With full details, fields are tab-separated and paste straight into a spreadsheet.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Why use a Brazilian name generator?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Realistic Brazilian names are handy whenever you build or test software for Brazil: filling forms, seeding
          databases, creating mock customers alongside a generated CPF, testing how your system handles accented
          characters (like João, Lívia or Araújo), developing games or writing stories set in Brazil.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Fake Brazilian person generator</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          With full details on, each name comes with a CPF (Brazil's taxpayer ID) that passes validation, a date of
          birth for someone aged 18 to 70 and an email on example.com, a domain reserved for examples that never
          delivers mail to anyone. That is enough to fill in test sign-ups without using real people's data.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">How Brazilian names are built</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Brazilians usually have a first name followed by two surnames, typically one from the mother and one from the
          father, such as Maria Silva Santos. The generator combines common Brazilian first names and surnames to
          simulate real names, so you don't have to invent them by hand.
        </p>
      </section>

      <div className="rounded-lg border border-border bg-muted/60 p-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">NOTE:</strong> The generated names are fictitious and should only be used
          for testing, development or entertainment purposes.
        </p>
      </div>
    </>
  ),
};

export default function GenerateNames() {
  const locale = useLocale();
  const copy = useCopy({ pt, en });
  const uiCopy = useUiCopy();
  const [gender, setGender] = useState<Gender>("any");
  const [quantity, setQuantity] = useState("1");
  const [details, setDetails] = useState(false);
  const [people, setPeople] = useState<Person[]>([]);

  const amount = Math.min(Math.max(Number.parseInt(quantity, 10) || 1, 1), MAX_QUANTITY);
  const dateFormat = new Intl.DateTimeFormat(INTL_LOCALE[locale]);

  const generate = (nextGender = gender, nextAmount = amount) => {
    const today = new Date();
    setPeople(Array.from({ length: nextAmount }, () => generatePerson(nextGender, today)));
  };

  useEffect(() => {
    const today = new Date();
    setPeople([generatePerson("any", today)]);
  }, []);

  const lines = people.map((person) =>
    details
      ? [person.name, person.cpf, dateFormat.format(person.birthDate), person.email].join("\t")
      : person.name,
  );

  const handleCopy = () => {
    if (lines.length === 0) return;
    navigator.clipboard.writeText(lines.join("\n"));
    toast({ title: uiCopy.copied });
  };

  const genders: { value: Gender; label: string }[] = [
    { value: "any", label: copy.any },
    { value: "male", label: copy.male },
    { value: "female", label: copy.female },
  ];

  return (
    <ToolLayout title={copy.title} intro={copy.intro}>
      <div className="rounded-lg border border-border bg-card p-4 sm:p-6 max-md:flex max-md:flex-col max-md:gap-4 md:space-y-5 shadow-xs">
        <div className="grid gap-4 sm:gap-5 min-[360px]:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <span id="gender-label" className="block text-sm font-medium leading-none text-foreground">
              {copy.genderLabel}
            </span>
            <div role="group" className="flex gap-2" aria-labelledby="gender-label">
              {genders.map(({ value, label }) => (
                <Button
                  key={value}
                  size="sm"
                  variant={gender === value ? "default" : "secondary"}
                  aria-pressed={gender === value}
                  onClick={() => {
                    setGender(value);
                    generate(value);
                  }}
                  className="flex-1 max-sm:px-1"
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
          <Field label={copy.quantity}>
            {(id) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_QUANTITY}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="h-9 w-20"
              />
            )}
          </Field>
        </div>

        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="person-details" className="text-sm font-normal text-foreground">
            {copy.details}
          </Label>
          <Switch
            id="person-details"
            checked={details}
            onCheckedChange={(checked) => {
              setDetails(checked);
              if (people.length === 0) generate();
            }}
          />
        </div>

        <div className="flex flex-wrap gap-3 max-md:order-first max-md:[&>*]:flex-1">
          <Button onClick={() => generate()} className="px-8">{copy.generate}</Button>
          <Button variant="secondary" onClick={handleCopy} disabled={people.length === 0} className="gap-2">
            <Copy className="h-4 w-4" /> {copy.copy}
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 max-md:-order-1 md:p-5" aria-live="polite">
        <p className="text-sm font-medium text-muted-foreground mb-2">{people.length > 1 ? copy.generatedNames : copy.generatedName}</p>
        <ul
          tabIndex={people.length > 1 ? 0 : undefined}
          aria-label={copy.generatedNames}
          className="max-h-56 space-y-3 overflow-y-auto md:max-h-[420px]"
        >
          {people.length === 0 && (
            <li className="invisible min-h-7 text-xl font-semibold" aria-hidden="true">
              {PLACEHOLDER_NAME}
            </li>
          )}
          {people.map((person, i) => (
            <li key={i}>
              <p className={people.length > 1 ? "text-base font-semibold text-foreground" : "min-h-7 text-xl font-semibold text-foreground"}>
                {person.name}
              </p>
              {details && (
                <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
                  <dt className="text-muted-foreground">CPF</dt>
                  <dd className="font-mono text-foreground">{person.cpf}</dd>
                  <dt className="text-muted-foreground">{copy.birthDate}</dt>
                  <dd className="font-mono text-foreground">
                    {dateFormat.format(person.birthDate)} <span className="font-sans text-muted-foreground">({copy.years(person.age)})</span>
                  </dd>
                  <dt className="text-muted-foreground">E-mail</dt>
                  <dd className="font-mono text-foreground wrap-anywhere">{person.email}</dd>
                </dl>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-8 border-t border-border pt-10">
        {copy.content}

        <ToolFaq toolId="gerar-nomes" />

        <RelatedTools ids={["gerar-cpf", "gerar-cnpj", "gerar-numeros", "sorteador-de-nomes", "gerar-lorem", "gerar-rg", "gerar-cnh"]} />
      </div>
    </ToolLayout>
  );
}
