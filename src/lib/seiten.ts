// Feste Seiten aus src/content/seiten (Text aus Dateien, nicht aus dem Code): <kennung>.md in der Hauptsprache,
// <code>/<kennung>.md in einer weiteren Sprache (etwa en/autor.md). Seiten einer Sprache, die es (noch) nicht gibt,
// bleiben außen vor. Die Autorenseite trägt die Kennung "autor"; ihr Kurzprofil steht im Kasten unter jedem Artikel.
import fs from "node:fs";
import path from "node:path";
import { getCollection, type CollectionEntry } from "astro:content";
import { VORLESEN_ORDNER } from "./vorlesen-regeln.mjs";
import { HAUPTSPRACHE, istSprache, sprachPfad, type Gegenstuecke, type SprachCode } from "./sprache";

export type Seite = CollectionEntry<"seiten">;

export const AUTOR = "autor";

export function seitenSprache(seite: Seite): SprachCode {
  const teile = seite.id.split("/");
  return teile.length > 1 ? teile[0] : HAUPTSPRACHE;
}

export function seitenKennung(seite: Seite): string {
  return seite.id.split("/").at(-1)!;
}

export async function alleSeiten(sprache: SprachCode): Promise<Seite[]> {
  return (await getCollection("seiten")).filter((s) => seitenSprache(s) === sprache);
}

export async function autorSeite(sprache: SprachCode): Promise<Seite | undefined> {
  return (await alleSeiten(sprache)).find((s) => seitenKennung(s) === AUTOR);
}

// Werte für die Routen der festen Seiten einer Sprache (getStaticPaths)
export async function festeSeitenPfade(sprache: SprachCode) {
  return (await alleSeiten(sprache)).map((seite) => ({ params: { seite: seitenKennung(seite) }, props: { seite } }));
}

export function seitenPfad(seite: Seite): string {
  return sprachPfad(seitenSprache(seite), `/${seitenKennung(seite)}/`);
}

// Fassungen derselben Seite in allen eingerichteten Sprachen (gleiche Kennung): Sprachschalter und hreflang führen
// dorthin (RED-24); eine Fassung in einer Sprache ohne Sprachdatei zählt nicht; gibt es nur eine, keine
export async function seitenGegenstuecke(seite: Seite): Promise<Gegenstuecke | undefined> {
  const kennung = seitenKennung(seite);
  const fassungen = (await getCollection("seiten")).filter((s) => seitenKennung(s) === kennung && istSprache(seitenSprache(s)));
  return fassungen.length > 1 ? Object.fromEntries(fassungen.map((s) => [seitenSprache(s), seitenPfad(s)])) : undefined;
}

// Name des Vorlese-Tons einer Seite (RED-24): wie die Redaktion sie führt, die Hauptsprache unter ihrer Kennung (autor),
// jede weitere Sprache mit der Sprache dahinter (autor-en); der Ton liegt unter public/vorlesen/<name>.mp3
export function seitenTon(seite: Seite): string {
  const sprache = seitenSprache(seite);
  return sprache === HAUPTSPRACHE ? seitenKennung(seite) : `${seitenKennung(seite)}-${sprache}`;
}

// Gibt es für die Seite einen Ton (seine Beschreibung neben der MP3)? Ohne ihn zeigt die Seite keinen Spieler.
export function seitenTonDa(seite: Seite): boolean {
  return fs.existsSync(path.join(process.cwd(), "public", VORLESEN_ORDNER, `${seitenTon(seite)}.json`));
}
