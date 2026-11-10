// Sprachen der Seite an einem Ort. Die Hauptsprache (Deutsch) hat ihre Angaben in lib/seite.ts und liegt ohne Vorsatz
// unter der Basis; jede weitere Sprache kommt mit einer Datei src/content/sprachen/<code>.json der Redaktion dazu und
// liegt unter /<code>/. Ohne solche Datei gibt es nur die Hauptsprache.
// Alle Wörter der Oberfläche stehen je Sprache in src/woerter/<code>.json. de.json ist die Vorlage: jede andere
// Wörterdatei braucht dieselben Schlüssel. Fehlt die Wörterdatei einer Sprache oder ein Schlüssel darin, bricht der Bau
// mit einer Meldung ab, die nennt, was fehlt.
import { z } from "astro/zod";
import vorlage from "../woerter/de.json";
import { SEITE } from "./seite";
import { pfad } from "./pfad";

export type Woerter = typeof vorlage;
export type SprachCode = string;

export interface Sprache {
  code: SprachCode;
  name: string;
  kurzname: string;
  marke: { stark: string; leise: string };
  leitsatz: string;
  beschreibung: string;
  woerter: Woerter;
}

/** Pfad (mit Basis) der Seite in jeder Sprache, in der es sie gibt, nach Sprachcode */
export type Gegenstuecke = Readonly<Record<SprachCode, string>>;

const SPRACH_ANGABEN = z.object({
  code: z.string().regex(/^[a-z]{2,3}$/),
  name: z.string().min(1),
  marke: z.object({ stark: z.string().min(1), leise: z.string() }),
  leitsatz: z.string().min(1),
  beschreibung: z.string().min(1),
});

const ANGABEN_DATEIEN = import.meta.glob<unknown>("../content/sprachen/*.json", { eager: true, import: "default" });
const WOERTER_DATEIEN = import.meta.glob<unknown>("../woerter/*.json", { eager: true, import: "default" });

const dateiCode = (datei: string) => datei.replace(/^.*\/([^/]+)\.json$/, "$1");

// Schlüssel der Vorlage, die im Wert fehlen oder eine andere Form haben (Text, Liste von Texten, Gruppe)
function abweichungen(soll: unknown, ist: unknown, weg: string): string[] {
  if (typeof soll === "string") return typeof ist === "string" ? [] : [weg];
  if (Array.isArray(soll)) return Array.isArray(ist) && ist.every((t) => typeof t === "string") ? [] : [weg];
  if (typeof ist !== "object" || ist === null || Array.isArray(ist)) return [weg];
  return Object.entries(soll as Record<string, unknown>).flatMap(([schluessel, wert]) =>
    abweichungen(wert, (ist as Record<string, unknown>)[schluessel], weg ? `${weg}.${schluessel}` : schluessel));
}

function woerterLaden(code: SprachCode): Woerter {
  const woerter = WOERTER_DATEIEN[`../woerter/${code}.json`];
  if (woerter === undefined) {
    throw new Error(`Sprache ${code}: es fehlt die Wörterdatei src/woerter/${code}.json (Vorlage: src/woerter/de.json)`);
  }
  const fehlt = abweichungen(vorlage, woerter, "");
  if (fehlt.length > 0) throw new Error(`src/woerter/${code}.json: es fehlen oder passen nicht ${fehlt.join(", ")}`);
  return woerter as Woerter;
}

function weitereSprache([datei, roh]: [string, unknown]): Sprache {
  const ergebnis = SPRACH_ANGABEN.safeParse(roh);
  if (!ergebnis.success) throw new Error(`${datei}: ungültige Angaben zur Sprache: ${ergebnis.error.message}`);
  const angaben = ergebnis.data;
  if (angaben.code !== dateiCode(datei)) throw new Error(`${datei}: code "${angaben.code}" passt nicht zum Dateinamen`);
  if (angaben.code === SEITE.sprache) throw new Error(`${datei}: ${SEITE.sprache} ist die Hauptsprache (lib/seite.ts)`);
  return { ...angaben, kurzname: angaben.name, woerter: woerterLaden(angaben.code) };
}

export const HAUPTSPRACHE: SprachCode = SEITE.sprache;

const HAUPT: Sprache = {
  code: SEITE.sprache,
  name: SEITE.name,
  kurzname: SEITE.kurzname,
  marke: SEITE.marke,
  leitsatz: SEITE.leitsatz,
  beschreibung: SEITE.beschreibung,
  woerter: woerterLaden(SEITE.sprache),
};

/** Alle Sprachen, die Hauptsprache zuerst, die weiteren nach Code */
export const SPRACHEN: readonly Sprache[] = [
  HAUPT,
  ...Object.entries(ANGABEN_DATEIEN).map(weitereSprache).sort((a, b) => a.code.localeCompare(b.code)),
];

export const WEITERE_SPRACHEN: readonly Sprache[] = SPRACHEN.slice(1);

export function istSprache(code: SprachCode): boolean {
  return SPRACHEN.some((s) => s.code === code);
}

export function sprache(code: SprachCode): Sprache {
  const gefunden = SPRACHEN.find((s) => s.code === code);
  if (!gefunden) throw new Error(`Sprache "${code}" ist unbekannt; es fehlt src/content/sprachen/${code}.json`);
  return gefunden;
}

export function woerter(code: SprachCode): Woerter {
  return sprache(code).woerter;
}

/** Weg innerhalb einer Sprache als Pfad mit Basis: die Hauptsprache ohne Vorsatz, jede weitere unter /<code> */
export function sprachPfad(code: SprachCode, weg: string): string {
  const vorsatz = code === HAUPTSPRACHE ? "" : `/${code}`;
  return pfad(`${vorsatz}${weg.startsWith("/") ? weg : `/${weg}`}`);
}

export function startPfad(code: SprachCode): string {
  return sprachPfad(code, "/");
}

/** Sprache einer Seite aus ihrem Pfad, für Bausteine im Artikeltext, die keine Angaben von der Seite bekommen */
export function spracheVonPfad(pfadname: string): SprachCode {
  return WEITERE_SPRACHEN.find((s) => pfadname.startsWith(startPfad(s.code)))?.code ?? HAUPTSPRACHE;
}

/** Werte für den Platz [sprache] der Seiten weiterer Sprachen (src/pages/[sprache]) */
export function weitereSprachenPfade() {
  return WEITERE_SPRACHEN.map((s) => ({ params: { sprache: s.code } }));
}

/** Gebietsschema für soziale Netze (og:locale), etwa de_DE */
export function ogGebietsschema(code: SprachCode): string {
  return woerter(code).gebietsschema.replace("-", "_");
}

/** Die Startseiten aller Sprachen sind einander Gegenstücke */
export function startGegenstuecke(): Gegenstuecke {
  return Object.fromEntries(SPRACHEN.map((s) => [s.code, startPfad(s.code)]));
}
