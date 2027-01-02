import { useMemo, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { CopyButton } from "@/components/copy-button";
import { Field } from "@/components/form-field";
import { OptionToggle } from "@/components/option-toggle";
import { RelatedTools } from "@/components/related-tools";
import { ToolLayout } from "@/components/tool-layout";
import { ToolFaq } from "@/components/tool-faq";
import { ToolLink } from "@/components/tool-link";
import { ToolSection } from "@/components/tool-section";
import { binaryToText, textToBinary } from "@/lib/binary-text";
import { useCopy } from "@/lib/i18n";

const LETTERS = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
const DIGITS = Array.from("0123456789");

function Examples({ items }: { items: readonly string[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>
          <strong>{item}</strong> = <code className="break-words">{textToBinary(item)}</code>
        </li>
      ))}
    </ul>
  );
}

const pt = {
  title: "Tradutor de Código Binário",
  intro:
    "Traduza texto para binário e binário para texto online. Digite uma palavra, um nome ou uma frase para ver em código binário, ou cole os zeros e uns para descobrir o que está escrito. Aceita acentos, cedilha e emojis.",
  defaultText: "Olá, mundo!",
  modeLabel: "Traduzir",
  encode: "Texto para binário",
  decode: "Binário para texto",
  encodeInput: "Texto",
  decodeInput: "Código binário",
  encodePlaceholder: "Digite seu nome ou uma frase",
  decodePlaceholder: "Ex.: 01001111 01101001",
  spaces: "Separar as letras com espaço",
  encodeResult: "Em binário",
  decodeResult: "Texto traduzido",
  errors: {
    "invalid-character": "O código binário só pode ter 0 e 1. Para traduzir letras, escolha Texto para binário.",
    incomplete: "Código incompleto: cada letra usa 8 dígitos (bits). Confira se faltou algum 0 ou 1.",
  },
  alphabetTitle: "Alfabeto binário de A a Z",
  alphabetIntro:
    "Cada letra tem um código de 8 bits na tabela ASCII. Maiúsculas e minúsculas têm códigos diferentes: só muda o terceiro dígito, que é 0 na maiúscula e 1 na minúscula.",
  letter: "Letra",
  uppercase: "Maiúscula",
  lowercase: "Minúscula",
  digitsTitle: "Números de 0 a 9 em código binário",
  digitsIntro: (
    <>
      Estes são os códigos dos números quando fazem parte de um texto, como em uma senha ou um endereço. Para converter
      o valor de um número (por exemplo, 10 = 1010), use o{" "}
      <ToolLink id="converter-numeros" className="text-primary underline">conversor de bases numéricas</ToolLink>.
    </>
  ),
  digit: "Número",
  digitCode: "Código binário",
  content: (
    <>
      <ToolSection title="Como traduzir binário para texto">
        <ol>
          <li>Escolha Binário para texto e cole o código no campo.</li>
          <li>Os zeros e uns são separados em grupos de 8. Cada grupo é um byte.</li>
          <li>Cada byte vira um número, e esse número corresponde a um caractere.</li>
        </ol>
        <p>
          Para fazer na mão, some os valores das posições que têm 1: 128, 64, 32, 16, 8, 4, 2 e 1. Em{" "}
          <code>01000001</code>, são 64 + 1 = 65, que na tabela ASCII é a letra A.
        </p>
      </ToolSection>

      <ToolSection title="Como escrever seu nome em binário">
        <p>
          Digite o nome em Texto para binário e copie o resultado. Se preferir usar a tabela, troque cada letra pelo
          código dela, na mesma ordem. O nome Ana, por exemplo, junta os códigos de A, n e a.
        </p>
        <Examples items={["Ana", "João", "Maria"]} />
      </ToolSection>

      <ToolSection title="Exemplos de palavras e frases em binário">
        <Examples items={["Oi", "Amor", "Eu te amo", "Brasil"]} />
        <p>
          O espaço entre as palavras também é um caractere e tem código próprio: <code>00100000</code>.
        </p>
      </ToolSection>

      <ToolSection title="Letras com acento em binário">
        <p>
          A tabela ASCII não tem acentos. Por isso, em UTF-8, o padrão usado na internet, letras como ã, é e ç ocupam 2
          bytes (16 bits), e um emoji costuma ocupar 4 bytes ou mais.
        </p>
        <Examples items={["ã", "é", "ç"]} />
      </ToolSection>

      <ToolSection title="O que é código binário?">
        <p>
          É o sistema que representa informações usando só dois símbolos, 0 e 1. Os computadores trabalham assim porque
          seus circuitos têm dois estados, ligado e desligado. Cada 0 ou 1 é um bit, e 8 bits formam um byte. Textos,
          fotos, músicas e vídeos são guardados dessa forma.
        </p>
      </ToolSection>
    </>
  ),
};

const en: typeof pt = {
  title: "Binary Code Translator",
  intro:
    "Translate text to binary and binary to text online. Type a word, a name or a sentence to see it in binary code, or paste the zeros and ones to find out what they say. Accented letters and emoji are supported.",
  defaultText: "Hello, world!",
  modeLabel: "Translate",
  encode: "Text to binary",
  decode: "Binary to text",
  encodeInput: "Text",
  decodeInput: "Binary code",
  encodePlaceholder: "Type your name or a sentence",
  decodePlaceholder: "e.g. 01001000 01101001",
  spaces: "Separate letters with spaces",
  encodeResult: "In binary",
  decodeResult: "Translated text",
  errors: {
    "invalid-character": "Binary code can only contain 0 and 1. To translate letters, choose Text to binary.",
    incomplete: "Incomplete code: each letter uses 8 digits (bits). Check for a missing 0 or 1.",
  },
  alphabetTitle: "Binary alphabet from A to Z",
  alphabetIntro:
    "Each letter has an 8-bit code in the ASCII table. Uppercase and lowercase letters have different codes: only the third digit changes, 0 for uppercase and 1 for lowercase.",
  letter: "Letter",
  uppercase: "Uppercase",
  lowercase: "Lowercase",
  digitsTitle: "Numbers 0 to 9 in binary code",
  digitsIntro: (
    <>
      These are the codes for digits that are part of a text, such as a password or an address. To convert the value of
      a number (for example, 10 = 1010), use the <ToolLink id="converter-numeros" className="text-primary underline">number base converter</ToolLink>.
    </>
  ),
  digit: "Number",
  digitCode: "Binary code",
  content: (
    <>
      <ToolSection title="How to translate binary to text">
        <ol>
          <li>Choose Binary to text and paste the code into the field.</li>
          <li>The zeros and ones are split into groups of 8. Each group is one byte.</li>
          <li>Each byte becomes a number, and that number stands for a character.</li>
        </ol>
        <p>
          To do it by hand, add up the values of the positions that hold a 1: 128, 64, 32, 16, 8, 4, 2 and 1. In{" "}
          <code>01000001</code> that is 64 + 1 = 65, which is the letter A in the ASCII table.
        </p>
      </ToolSection>

      <ToolSection title="How to write your name in binary">
        <p>
          Type your name in Text to binary and copy the result. To use the table instead, replace each letter with its
          code, in the same order. The name Anna, for example, joins the codes for A, n, n and a.
        </p>
        <Examples items={["Anna", "John", "Emma"]} />
      </ToolSection>

      <ToolSection title="Words and phrases in binary code">
        <Examples items={["Hi", "Hello", "Love", "I love you"]} />
        <p>
          The space between words is a character too, with its own code: <code>00100000</code>.
        </p>
      </ToolSection>

      <ToolSection title="Accented letters and emoji in binary">
        <p>
          The ASCII table has no accented letters. In UTF-8, the standard used on the web, letters such as é and ñ take 2
          bytes (16 bits), and an emoji usually takes 4 bytes or more.
        </p>
        <Examples items={["é", "ñ", "ü"]} />
      </ToolSection>

      <ToolSection title="What is binary code?">
        <p>
          It is a system that represents information using only two symbols, 0 and 1. Computers work this way because
          their circuits have two states, on and off. Each 0 or 1 is a bit, and 8 bits make a byte. Text, photos, music
          and videos are all stored like this.
        </p>
      </ToolSection>
    </>
  ),
};

export default function BinaryTranslator() {
  const copy = useCopy({ pt, en });
  const [encoding, setEncoding] = useState(true);
  const [spaces, setSpaces] = useState(true);
  const [input, setInput] = useState(copy.defaultText);

  const result = useMemo(
    () => (encoding ? { text: textToBinary(input, spaces ? " " : "") } : binaryToText(input)),
    [input, encoding, spaces],
  );
  const output = "text" in result ? result.text : "";

  const changeMode = (encode: boolean) => {
    if (encode === encoding) return;
    setEncoding(encode);
    setInput(output);
  };

  return (
    <ToolLayout title={copy.title} intro={copy.intro}>
      <div className="rounded-lg border border-border bg-card p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-xs">
        <OptionToggle
          label={copy.modeLabel}
          value={encoding}
          onChange={changeMode}
          trueLabel={copy.encode}
          falseLabel={copy.decode}
        />
        <Field label={encoding ? copy.encodeInput : copy.decodeInput}>
          {(id) => (
            <Textarea
              id={id}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={encoding ? copy.encodePlaceholder : copy.decodePlaceholder}
              rows={5}
              spellCheck={false}
              className="font-mono text-[13px] resize-y max-md:h-20"
            />
          )}
        </Field>
        {encoding && (
          <label className="flex items-center gap-3 text-sm text-foreground">
            <Switch checked={spaces} onCheckedChange={setSpaces} />
            {copy.spaces}
          </label>
        )}
      </div>

      {"error" in result ? (
        <p role="status" className="text-sm text-destructive">{copy.errors[result.error]}</p>
      ) : (
        output && (
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">{encoding ? copy.encodeResult : copy.decodeResult}</p>
              <CopyButton value={output} />
            </div>
            <p className="whitespace-pre-wrap wrap-anywhere font-mono text-sm text-foreground">{output}</p>
          </div>
        )
      )}

      <div className="space-y-8 border-t border-border pt-10">
        <ToolSection title={copy.alphabetTitle}>
          <p>{copy.alphabetIntro}</p>
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium sm:px-4">{copy.letter}</th>
                  <th scope="col" className="px-3 py-2 font-medium sm:px-4">{copy.uppercase}</th>
                  <th scope="col" className="px-3 py-2 font-medium sm:px-4">{copy.lowercase}</th>
                </tr>
              </thead>
              <tbody>
                {LETTERS.map((letter) => (
                  <tr key={letter} className="border-t border-border">
                    <th scope="row" className="px-3 py-1.5 font-medium text-foreground sm:px-4">
                      {letter} {letter.toLowerCase()}
                    </th>
                    <td className="px-3 py-1.5 font-mono sm:px-4">{textToBinary(letter)}</td>
                    <td className="px-3 py-1.5 font-mono sm:px-4">{textToBinary(letter.toLowerCase())}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ToolSection>

        <ToolSection title={copy.digitsTitle}>
          <p>{copy.digitsIntro}</p>
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium sm:px-4">{copy.digit}</th>
                  <th scope="col" className="px-3 py-2 font-medium sm:px-4">{copy.digitCode}</th>
                </tr>
              </thead>
              <tbody>
                {DIGITS.map((digit) => (
                  <tr key={digit} className="border-t border-border">
                    <th scope="row" className="px-3 py-1.5 font-medium text-foreground sm:px-4">{digit}</th>
                    <td className="px-3 py-1.5 font-mono sm:px-4">{textToBinary(digit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ToolSection>

        {copy.content}
        <ToolFaq toolId="tradutor-binario" />
        <RelatedTools ids={["converter-numeros", "codificar-base64", "editar-texto", "contador-de-caracteres"]} />
      </div>
    </ToolLayout>
  );
}
