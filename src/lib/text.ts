// Texte aus den Wörterdateien (src/woerter) mit Werten füllen. Ohne Bezug zu Bau oder Seite: gemeinsam für den Bau und
// die Skripte im Browser.

/** Formen eines Texts mit Anzahl nach den Mehrzahlregeln der Sprache (Intl.PluralRules); "other" ist immer da. */
export type Mehrzahl = { one: string; other: string } & Partial<Record<Intl.LDMLPluralRule, string>>;

/** Setzt Werte für Platzhalter wie {name} ein; ein Platzhalter ohne Wert bleibt stehen. */
export function fuellen(text: string, werte: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (ganz, name: string) => (name in werte ? String(werte[name]) : ganz));
}

/** Text mit Anzahl n in der passenden Form, etwa "1 Artikel" oder "3 articles"; n steht für {n}. */
export function anzahl(gebietsschema: string, formen: Mehrzahl, n: number, werte: Record<string, string | number> = {}): string {
  const form = formen[new Intl.PluralRules(gebietsschema).select(n)] ?? formen.other;
  return fuellen(form, { ...werte, n });
}
