// Feed (RSS 2.0) der Artikel einer Sprache, neueste zuerst: zum Abonnieren in jedem Feedleser. Ein Nachtrag setzt das
// Datum des Eintrags nicht neu; er steht im Artikel selbst.
import rss from "@astrojs/rss";
import { alleArtikel, artikelPfad } from "./artikel";
import { SEITE } from "./seite";
import { sprache as spracheVon, startPfad, type SprachCode } from "./sprache";

export async function feed(sprache: SprachCode, adresse: URL | undefined): Promise<Response> {
  const angaben = spracheVon(sprache);
  const artikel = await alleArtikel(sprache);
  return rss({
    title: angaben.name,
    description: angaben.beschreibung,
    site: new URL(startPfad(sprache), adresse),
    items: artikel.map((a) => ({
      title: a.data.titel,
      description: a.data.zusammenfassung,
      pubDate: a.data.datum,
      link: artikelPfad(a),
      author: SEITE.autor,
      categories: a.data.schlagworte.thema,
    })),
    customData: `<language>${sprache}</language>`,
  });
}
