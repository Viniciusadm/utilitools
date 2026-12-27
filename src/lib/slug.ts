export type SlugSeparator = "-" | "_";

const UNDECOMPOSABLE: Record<string, string> = {
  ß: "ss", æ: "ae", Æ: "AE", œ: "oe", Œ: "OE", ø: "o", Ø: "O", ł: "l", Ł: "L", đ: "d", Đ: "D", þ: "th", Þ: "TH",
};

export function stripDiacritics(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function slugify(text: string, separator: SlugSeparator = "-", lowercase = true) {
  const slug = stripDiacritics(text)
    .replace(/[ßæÆœŒøØłŁđĐþÞ]/g, (letter) => UNDECOMPOSABLE[letter])
    .replace(/['’]/g, "")
    .replace(/[^A-Za-z0-9]+/g, separator)
    .replace(separator === "-" ? /^-+|-+$/g : /^_+|_+$/g, "");
  return lowercase ? slug.toLowerCase() : slug;
}
