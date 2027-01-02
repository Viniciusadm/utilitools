export type BinaryDecodeError = "invalid-character" | "incomplete";

export type BinaryDecodeResult = { text: string } | { error: BinaryDecodeError };

export function textToBinary(text: string, separator = " ") {
  return Array.from(new TextEncoder().encode(text), (byte) => byte.toString(2).padStart(8, "0")).join(separator);
}

function chunk(bits: string, size: number) {
  return bits.match(new RegExp(`.{${size}}`, "g")) ?? [];
}

function splitBytes(groups: string[]): string[] | null {
  if (groups.every((group) => group.length >= 6 && group.length <= 8)) return groups;
  const bits = groups.join("");
  if (bits.length % 8 === 0) return chunk(bits, 8);
  if (groups.length === 1 && bits.length % 7 === 0) return chunk(bits, 7);
  return null;
}

export function binaryToText(value: string): BinaryDecodeResult {
  const groups = value
    .replace(/(^|[\s,;|])0b/gi, "$1")
    .split(/[\s,;|_-]+/)
    .filter(Boolean);
  if (groups.length === 0) return { text: "" };
  if (groups.some((group) => /[^01]/.test(group))) return { error: "invalid-character" };

  const parts = splitBytes(groups);
  if (!parts) return { error: "incomplete" };

  const bytes = Uint8Array.from(parts, (part) => parseInt(part, 2));
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { text: new TextDecoder("windows-1252").decode(bytes) };
  }
}
