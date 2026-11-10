// Zugriff auf die Artikel: welche gezeigt werden, in welcher Reihenfolge, und was sich aus ihnen ableitet
// (Adresse, Gegenstücke in anderen Sprachen, letzte Änderung, Lesezeit, Klartext für die Suche, Schlagworte).
import { getCollection, type CollectionEntry } from "astro:content";
import { SCHLAGWORT_ARTEN, artikelArt, kennung, type SchlagwortArt } from "./aufbau";
import { HAUPTSPRACHE, istSprache, sprachPfad, woerter, type Gegenstuecke, type SprachCode } from "./sprache";

export type Artikel = CollectionEntry<"artikel">;

// Entwürfe liegen nie im Repo. Die Vorschau zur Abnahme baut mit den Entwürfen dazu und nennt ihre Kennungen in
// KIW_ENTWUERFE (durch Komma getrennt); nur sie tragen dann das Etikett "Entwurf". Im Bau für die Veröffentlichung ist
// die Liste leer.
const ENTWUERFE = new Set((process.env.KIW_ENTWUERFE ?? "").split(",").map((k) => k.trim()).filter(Boolean));

export function istEntwurf(artikel: Artikel): boolean {
  return ENTWUERFE.has(artikel.id);
}

const WOERTER_JE_MINUTE = 200;

// Alle Artikel aller Sprachen, geprüft: die Sprache ist bekannt, eine Übersetzung zeigt auf einen Artikel der
// Hauptsprache, und je Original gibt es höchstens eine Übersetzung in jede Sprache. Sonst bricht der Bau ab.
async function artikelAllerSprachen(): Promise<Artikel[]> {
  const artikel = await getCollection("artikel");
  const nachKennung = new Map(artikel.map((a) => [a.id, a]));
  const paare = new Set<string>();
  for (const a of artikel) {
    const { sprache, original } = a.data;
    if (!istSprache(sprache)) throw new Error(`${a.id}: zur Sprache "${sprache}" fehlt src/content/sprachen/${sprache}.json`);
    if (!original) continue;
    if (nachKennung.get(original)?.data.sprache !== HAUPTSPRACHE) {
      throw new Error(`${a.id}: original "${original}" ist kein Artikel der Hauptsprache ${HAUPTSPRACHE}`);
    }
    const paar = `${original} ${sprache}`;
    if (paare.has(paar)) throw new Error(`${original}: mehr als eine Übersetzung in die Sprache ${sprache}`);
    paare.add(paar);
  }
  return artikel;
}

// Die Artikel einer Sprache, der neueste zuerst
export async function alleArtikel(sprache: SprachCode): Promise<Artikel[]> {
  const artikel = (await artikelAllerSprachen()).filter((a) => a.data.sprache === sprache);
  return artikel.sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime());
}

export function artikelPfad(artikel: Artikel): string {
  return sprachPfad(artikel.data.sprache, `/artikel/${artikel.id}/`);
}

// Der Artikel und seine Fassungen in anderen Sprachen (Original und Übersetzungen); ohne andere Fassung keine
export async function gegenstuecke(artikel: Artikel): Promise<Gegenstuecke | undefined> {
  const stamm = artikel.data.original ?? artikel.id;
  const fassungen = (await artikelAllerSprachen()).filter((a) => a.id === stamm || a.data.original === stamm);
  return fassungen.length > 1 ? Object.fromEntries(fassungen.map((a) => [a.data.sprache, artikelPfad(a)])) : undefined;
}

// Nachträge in zeitlicher Folge, der älteste zuerst
export function nachtraege(artikel: Artikel) {
  return [...artikel.data.nachtraege].sort((a, b) => a.datum.getTime() - b.datum.getTime());
}

export function letzteAenderung(artikel: Artikel): Date {
  return nachtraege(artikel).reduce((spaetestes, n) => (n.datum > spaetestes ? n.datum : spaetestes), artikel.data.datum);
}

// Lesbarer Text ohne Markdown-, MDX- und Code-Auszeichnung, für Lesezeit und Suche
export function klartext(markdown: string): string {
  return markdown
    .replace(/^\s*(import|export)\s.*$/gm, " ")
    .replace(/```[^\n]*\n/g, " ")
    .replace(/<\/?[A-Za-z][^>]*>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*\|?\s*:?-{3,}.*$/gm, " ")
    .replace(/[#>*_`|~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function lesezeit(artikel: Artikel): number {
  const woerter = klartext(artikel.body ?? "").split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(woerter / WOERTER_JE_MINUTE));
}

// Werte eines Artikels zu einer Art von Schlagwort: die Artikelart mit ihrem Namen in der Sprache des Artikels, die
// freien aus den Angaben (eine Übersetzung bringt sie schon übersetzt mit)
export function schlagwortWerte(artikel: Artikel, art: SchlagwortArt): readonly string[] {
  return art === "art" ? [woerter(artikel.data.sprache).artikelarten[artikel.data.art]] : artikel.data.schlagworte[art];
}

// Fehlt eine Zwischenüberschrift der festen Gliederung (Messung, Vergleich) oder steht sie an falscher Stelle, ist das
// ein Fehler im Inhalt; die Meldung nennt, was erwartet wird. Die Überschriften stehen je Sprache in der Wörterdatei.
export function gliederungPruefen(artikel: Artikel, ueberschriften: string[]): void {
  const { art } = artikel.data;
  if (!artikelArt(art).festeGliederung) return;
  const w = woerter(artikel.data.sprache);
  const verlangt = (w.gliederung as Partial<Record<string, readonly string[]>>)[art];
  if (!verlangt) throw new Error(`Wörterdatei ${artikel.data.sprache}: es fehlt gliederung.${art}`);
  const gefunden = ueberschriften.filter((u) => verlangt.includes(u));
  if (gefunden.join("|") !== verlangt.join("|")) {
    throw new Error(`${artikel.id}: Art ${w.artikelarten[art]} verlangt die Zwischenüberschriften ` +
      `${verlangt.map((v) => `"## ${v}"`).join(", ")} in dieser Reihenfolge; gefunden: ${ueberschriften.join(", ") || "keine"}`);
  }
}

export interface Schlagwort {
  art: SchlagwortArt;
  wert: string;
  kennung: string;
  artikel: Artikel[];
}

// Werte für die Routen der Artikel einer Sprache (getStaticPaths)
export async function artikelSeitenPfade(sprache: SprachCode) {
  return (await alleArtikel(sprache)).map((artikel) => ({ params: { id: artikel.id }, props: { artikel } }));
}

// Werte für die Routen der Schlagworte einer Sprache (getStaticPaths)
export async function schlagwortSeitenPfade(sprache: SprachCode) {
  const gesammelt = sammleSchlagworte(await alleArtikel(sprache), sprache);
  return [...gesammelt.values()].flat().map((schlagwort) => ({
    params: { art: schlagwort.art, kennung: schlagwort.kennung },
    props: { sprache, schlagwort },
  }));
}

export function schlagwortPfad(sprache: SprachCode, art: SchlagwortArt, wert: string): string {
  return sprachPfad(sprache, `/schlagworte/${art}/${kennung(wert)}/`);
}

// Alle Schlagworte je Art in den Artikeln einer Sprache, die häufigsten zuerst. Zwei Schreibweisen mit derselben
// Kennung sind ein Fehler im Inhalt und brechen den Bau ab, statt still zwei Seiten zu einer zu machen.
export function sammleSchlagworte(artikel: Artikel[], sprache: SprachCode): Map<SchlagwortArt, Schlagwort[]> {
  const gebietsschema = woerter(sprache).gebietsschema;
  const ergebnis = new Map<SchlagwortArt, Schlagwort[]>();
  for (const { schluessel: art } of SCHLAGWORT_ARTEN) {
    const nachKennung = new Map<string, Schlagwort>();
    for (const a of artikel) {
      for (const wert of schlagwortWerte(a, art)) {
        const k = kennung(wert);
        const vorhanden = nachKennung.get(k);
        if (vorhanden && vorhanden.wert !== wert) {
          throw new Error(`Schlagwort ${art}: "${wert}" (${a.id}) und "${vorhanden.wert}" ergeben dieselbe Kennung "${k}"`);
        }
        const eintrag = vorhanden ?? { art, wert, kennung: k, artikel: [] };
        eintrag.artikel.push(a);
        nachKennung.set(k, eintrag);
      }
    }
    ergebnis.set(art, [...nachKennung.values()].sort((x, y) => y.artikel.length - x.artikel.length || x.wert.localeCompare(y.wert, gebietsschema)));
  }
  return ergebnis;
}
