import { secureRandomInt } from "@/lib/random";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function letter() {
  return LETTERS[secureRandomInt(26)];
}

function digit() {
  return String(secureRandomInt(10));
}

export function generatePlate(mercosul: boolean, hyphen: boolean) {
  const prefix = letter() + letter() + letter();
  if (mercosul) return `${prefix}${digit()}${letter()}${digit()}${digit()}`;
  return `${prefix}${hyphen ? "-" : ""}${digit()}${digit()}${digit()}${digit()}`;
}

export type PlateConversion = { kind: "old" | "mercosul"; old: string; mercosul: string };

export function convertPlate(value: string): PlateConversion | null {
  const plate = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (/^[A-Z]{3}\d{4}$/.test(plate)) {
    const mercosul = plate.slice(0, 4) + LETTERS[Number(plate[4])] + plate.slice(5);
    return { kind: "old", old: `${plate.slice(0, 3)}-${plate.slice(3)}`, mercosul };
  }
  if (/^[A-Z]{3}\d[A-J]\d{2}$/.test(plate)) {
    const old = `${plate.slice(0, 3)}-${plate[3]}${LETTERS.indexOf(plate[4])}${plate.slice(5)}`;
    return { kind: "mercosul", old, mercosul: plate };
  }
  return null;
}
