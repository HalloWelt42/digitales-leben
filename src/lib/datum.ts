// Datumsangaben einheitlich: sichtbar im Format der Sprache (Wörterdatei: gebietsschema, datumsformat; deutsch
// 27.10.2026, englisch Oct 27, 2026), maschinenlesbar als ISO-Tag.
import { woerter, type SprachCode } from "./sprache";

const FORMATE = new Map<SprachCode, Intl.DateTimeFormat>();

function format(code: SprachCode): Intl.DateTimeFormat {
  let f = FORMATE.get(code);
  if (!f) {
    const w = woerter(code);
    f = new Intl.DateTimeFormat(w.gebietsschema, { ...(w.datumsformat as Intl.DateTimeFormatOptions), timeZone: "UTC" });
    FORMATE.set(code, f);
  }
  return f;
}

export function datumText(datum: Date, code: SprachCode): string {
  return format(code).format(datum);
}

export function datumIso(datum: Date): string {
  return datum.toISOString().slice(0, 10);
}
