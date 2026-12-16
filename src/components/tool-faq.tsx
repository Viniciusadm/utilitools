import { useUiCopy } from "@/i18n/ui";
import { useLocale } from "@/lib/i18n";
import { getToolSeo, type FaqItem } from "@/lib/tool-seo";

type PageSchema = {
  "@graph"?: { "@type": string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] }[];
};

function faqFromPage(): FaqItem[] {
  const source = document.querySelector('script[type="application/ld+json"]')?.textContent;
  if (!source) return [];
  const schema: PageSchema = JSON.parse(source);
  const entries = schema["@graph"]?.find((node) => node["@type"] === "FAQPage")?.mainEntity ?? [];
  return entries.map(({ name, acceptedAnswer }) => ({ question: name, answer: acceptedAnswer.text }));
}

export function ToolFaq({ toolId }: { toolId: string }) {
  const locale = useLocale();
  const copy = useUiCopy();
  const faq = import.meta.env.SSR || import.meta.env.DEV ? getToolSeo(toolId, locale)?.faq : faqFromPage();
  if (!faq?.length) return null;

  return (
    <section>
      <h2 className="text-lg font-semibold text-foreground mb-4">{copy.faq}</h2>
      <div className="space-y-5">
        {faq.map(({ question, answer }) => (
          <div key={question}>
            <h3 className="text-[15px] font-semibold text-foreground">{question}</h3>
            <p className="mt-1 text-[15px] leading-7 text-muted-foreground">{answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
