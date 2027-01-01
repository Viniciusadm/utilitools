
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "@/hooks/use-toast";
import { Copy } from "lucide-react";
import { ToolLayout } from "@/components/tool-layout";
import { ToolFaq } from "@/components/tool-faq";
import { RelatedTools } from "@/components/related-tools";
import { useUiCopy } from "@/i18n/ui";
import { useCopy } from "@/lib/i18n";

const LOREM_WORDS = [
  "lorem","ipsum","dolor","sit","amet","consectetur","adipiscing","elit","sed","do",
  "eiusmod","tempor","incididunt","ut","labore","et","dolore","magna","aliqua","enim",
  "ad","minim","veniam","quis","nostrud","exercitation","ullamco","laboris","nisi",
  "aliquip","ex","ea","commodo","consequat","duis","aute","irure","in","reprehenderit",
  "voluptate","velit","esse","cillum","fugiat","nulla","pariatur","excepteur","sint",
  "occaecat","cupidatat","non","proident","sunt","culpa","qui","officia","deserunt",
  "mollit","anim","id","est","laborum","ac","accumsan","aliquet","ante","arcu","at",
  "auctor","augue","bibendum","blandit","condimentum","congue","cras","cursus",
  "dapibus","diam","dictum","dignissim","donec","dui","efficitur","egestas","elementum",
  "facilisi","fames","faucibus","felis","fermentum","finibus","gravida","habitant",
  "hendrerit","iaculis","imperdiet","integer","interdum","justo","lacinia","lacus",
  "laoreet","lectus","leo","libero","ligula","lobortis","luctus","maecenas","massa",
  "mattis","mauris","maximus","metus","mi","morbi","nam","nec","neque","nibh","nunc",
  "odio","orci","ornare","pellentesque","pharetra","phasellus","placerat","porta",
  "porttitor","posuere","praesent","pretium","proin","pulvinar","purus","quam",
  "risus","rutrum","sagittis","sapien","scelerisque","semper","senectus","sociosqu",
  "sodales","sollicitudin","suscipit","suspendisse","tellus","tincidunt","tortor",
  "tristique","turpis","ultrices","ultricies","urna","varius","vehicula","vel",
  "vestibulum","vitae","vivamus","viverra","volutpat","vulputate",
  "aenean","aliquam","aptent","assumenda","atque","beatae","blanditiis","commodi",
  "consequuntur","corporis","corrupti","culpabo","cumque","debitis","delectus",
  "deleniti","distinctio","dolorum","ducimus","eligendi","enim","eos","error",
  "eveniet","excepturi","expedita","explicabo","facere","facilis","fuga","fugit",
  "harum","hic","illo","impedit","incidunt","inventore","ipsa","ipsum","iste",
  "itaque","iusto","labore","laboriosam","laudantium","libero","magnam","maiores",
  "maxime","minima","minus","molestiae","molestias","necessitatibus","nemo",
  "nesciunt","nihil","nisi","nobis","nostrum","nulla","numquam","obcaecati",
  "occaecati","odio","officiis","omnis","optio","pariatur","perferendis","perspiciatis",
  "placeat","porro","possimus","praesentium","provident","quae","quaerat","quam",
  "quasi","quia","quibusdam","quid","quisquam","quod","ratione","recusandae",
  "reiciendis","rem","repellat","repellendus","repudiandae","rerum","saepe",
  "sapiente","sed","sequi","similique","sint","soluta","suscipit","tempora",
  "tempore","tenetur","totam","ullam","unde","ut","vel","velit","veniam","veritatis",
  "vero","vitae","voluptas","voluptatem","voluptatibus","voluptatum",
  "ab","adipisci","alias","amet","animi","aperiam","asperiores","assumenda",
  "at","aut","beatae","blanditiis","commodi","consectetur","consequatur",
  "consequuntur","corporis","culpa","cum","debitis","deleniti","deserunt",
  "dicta","distinctio","dolore","dolorem","dolores","dolorum","ea","earum",
  "eius","eligendi","enim","eos","error","esse","est","et","eum","eveniet",
  "excepturi","expedita","explicabo","facere","facilis","fuga","fugit",
  "harum","hic","id","illo","impedit","in","incidunt","inventore","ipsa",
  "ipsum","iste","itaque","iusto","labore","laboriosam","laudantium",
  "libero","magnam","maiores","maxime","minima","minus","molestiae",
  "molestias","nam","necessitatibus","nemo","nesciunt","nihil","nisi",
  "nobis","nostrum","nulla","numquam","obcaecati","odit","officiis",
  "omnis","optio","pariatur","perferendis","perspiciatis","placeat",
  "porro","possimus","praesentium","provident","quae","quaerat",
  "quam","quasi","quia","quibusdam","quid","quisquam","quod",
  "ratione","recusandae","reiciendis","rem","repellat","repellendus",
  "repudiandae","rerum","saepe","sapiente","sed","sequi","similique",
  "sint","soluta","suscipit","tempora","tempore","tenetur","totam",
  "ullam","unde","ut","vel","velit","veniam","veritatis","vero",
  "vitae","voluptas","voluptatem","voluptatibus","voluptatum"
];

const CLASSIC_LOREM = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
].join("\n\n");

function randomWord() {
  return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
}

function generateSentence(minWords = 6, maxWords = 14): string {
  const len = minWords + Math.floor(Math.random() * (maxWords - minWords + 1));
  const words = Array.from({ length: len }, () => randomWord());
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return words.join(" ") + ".";
}

function generateParagraph(): string {
  const sentences = 3 + Math.floor(Math.random() * 4);
  return Array.from({ length: sentences }, () => generateSentence()).join(" ");
}

function generateByParagraphs(qty: number): string {
  return Array.from({ length: qty }, () => generateParagraph()).join("\n\n");
}

function generateByWords(qty: number): string {
  const words: string[] = [];
  while (words.length < qty) words.push(randomWord());
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return words.slice(0, qty).join(" ") + ".";
}

function generateByChars(qty: number): string {
  let result = "";
  while (result.length < qty) {
    result += (result ? " " : "") + randomWord();
  }
  return result.slice(0, qty);
}

type LoremUnit = "paragraphs" | "words" | "characters";

const pt = {
  title: "Gerador de Lorem Ipsum",
  intro:
    "Gere textos Lorem Ipsum online de forma rápida e prática. Você pode escolher gerar parágrafos, palavras ou até uma quantidade específica de caracteres. Ideal para testes de layout, softwares, sites e apresentações.",
  unit: "Tipo",
  units: {
    paragraphs: "Parágrafos",
    words: "Palavras",
    characters: "Caracteres",
  } as Record<LoremUnit, string>,
  quantity: "Quantidade",
  generate: "Gerar",
  copy: "Copiar",
  generatedText: "Texto gerado",
  stats: {
    characters: "Caracteres:",
    words: "Palavras:",
    lines: "Linhas:",
  },
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">O que é Lorem Ipsum?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Lorem Ipsum é um texto fictício utilizado na área de design, web e editoração para preencher espaços e
          demonstrar layouts. Ele permite que designers e desenvolvedores visualizem como um conteúdo ficará sem
          depender de textos reais.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Por que usar Lorem Ipsum?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Usar Lorem Ipsum ajuda a evitar distrações causadas por textos reais, mantendo o foco no design, na
          tipografia e na organização visual do conteúdo. É amplamente adotado em protótipos de sites, aplicativos
          e materiais gráficos.
        </p>
      </section>

      <div className="rounded-lg border border-border bg-muted/60 p-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">NOTA:</strong> O Lorem Ipsum gerado aqui é apenas para fins de teste
          e design. Ele não possui significado real e serve exclusivamente para preencher layouts.
        </p>
      </div>
    </>
  ),
};

const en: typeof pt = {
  title: "Lorem Ipsum Generator",
  intro:
    "Generate Lorem Ipsum placeholder text online, fast. Choose to generate paragraphs, words or an exact number of characters. Ideal for layout tests, software, websites, mockups and presentations.",
  unit: "Type",
  units: {
    paragraphs: "Paragraphs",
    words: "Words",
    characters: "Characters",
  },
  quantity: "Quantity",
  generate: "Generate",
  copy: "Copy",
  generatedText: "Generated text",
  stats: {
    characters: "Characters:",
    words: "Words:",
    lines: "Lines:",
  },
  content: (
    <>
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">What is Lorem Ipsum?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Lorem Ipsum is dummy text used in graphic design, web design and publishing to fill space and demonstrate
          layouts. It lets designers and developers see how content will look without depending on real copy.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-2">Why use Lorem Ipsum?</h2>
        <p className="text-[15px] leading-7 text-muted-foreground">
          Lorem Ipsum avoids the distraction of readable text, keeping the focus on design, typography and the visual
          structure of the content. It is widely used in website and app prototypes, wireframes and print materials.
        </p>
      </section>

      <div className="rounded-lg border border-border bg-muted/60 p-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">NOTE:</strong> The Lorem Ipsum generated here is for testing and design
          purposes only. It has no real meaning and is meant solely to fill layouts.
        </p>
      </div>
    </>
  ),
};

export default function GenerateLorem() {
  const copy = useCopy({ pt, en });
  const uiCopy = useUiCopy();
  const [unit, setUnit] = useState<LoremUnit>("paragraphs");
  const [quantity, setQuantity] = useState(3);
  const [output, setOutput] = useState(CLASSIC_LOREM);

  const stats = useMemo(() => {
    if (!output) return { chars: 0, words: 0, lines: 0 };
    return {
      chars: output.length,
      words: output.trim().split(/\s+/).filter(Boolean).length,
      lines: output.split("\n").filter((l) => l.trim()).length,
    };
  }, [output]);

  const handleGenerate = () => {
    const qty = Math.max(1, Math.min(quantity, 1000));
    let text = "";
    switch (unit) {
      case "paragraphs":
        text = generateByParagraphs(qty);
        break;
      case "words":
        text = generateByWords(qty);
        break;
      case "characters":
        text = generateByChars(qty);
        break;
    }
    setOutput(text);
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    toast({ title: uiCopy.copied });
  };

  return (
    <ToolLayout title={copy.title} intro={copy.intro}>
      <div className="rounded-lg border border-border bg-card p-4 sm:p-6 max-md:flex max-md:flex-col max-md:gap-4 md:space-y-5 shadow-xs">
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">{copy.unit}</Label>
            <ToggleGroup aria-label={copy.unit}
              type="single"
              value={unit}
              onValueChange={(v) => v && setUnit(v as LoremUnit)}
              className="flex-wrap justify-start"
            >
              <ToggleGroupItem value="paragraphs" className="px-3 text-sm">{copy.units.paragraphs}</ToggleGroupItem>
              <ToggleGroupItem value="words" className="px-3 text-sm">{copy.units.words}</ToggleGroupItem>
              <ToggleGroupItem value="characters" className="px-3 text-sm">{copy.units.characters}</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="field-quantity" className="text-sm font-medium text-foreground">{copy.quantity}</Label>
            <Input id="field-quantity"
              type="number"
              min={1}
              max={1000}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}

            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 max-md:order-first max-md:[&>*]:flex-1">
          <Button onClick={handleGenerate} className="px-8">{copy.generate}</Button>
          <Button variant="secondary" onClick={handleCopy} className="gap-2">
            <Copy className="h-4 w-4" /> {copy.copy}
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 max-md:-order-1 md:p-5 space-y-3">
        <p className="text-sm font-medium text-muted-foreground">{copy.generatedText}</p>
        <Textarea
          value={output}
          readOnly
          aria-label={copy.generatedText}
          className="min-h-[140px] md:min-h-[200px] bg-background border-border font-mono text-sm"
        />
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span>{copy.stats.characters} <strong className="text-foreground">{stats.chars}</strong></span>
          <span>{copy.stats.words} <strong className="text-foreground">{stats.words}</strong></span>
          <span>{copy.stats.lines} <strong className="text-foreground">{stats.lines}</strong></span>
        </div>
      </div>

      <div className="space-y-8 border-t border-border pt-10">
        {copy.content}

        <ToolFaq toolId="gerar-lorem" />

        <RelatedTools ids={["gerar-cpf", "gerar-cnpj", "gerar-numeros", "gerar-nomes", "gerar-rg", "gerar-rj"]} />
      </div>
    </ToolLayout>
  );
}
