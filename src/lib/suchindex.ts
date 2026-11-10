// Suchindex einer Sprache als statische Datei: je Artikel Titel, Frage (falls gesetzt, sonst leer), Zusammenfassung,
// Schlagworte (mit Artikelart) und Klartext. Die Suche (skripte/suche.ts) lädt ihn im Browser und braucht keinen Dienst.
import { SCHLAGWORT_ARTEN } from "./aufbau";
import { alleArtikel, artikelPfad, istEntwurf, klartext, schlagwortWerte } from "./artikel";
import { datumText } from "./datum";
import type { SprachCode } from "./sprache";
import type { SuchEintrag } from "../skripte/suchindex";

export async function suchindex(sprache: SprachCode): Promise<Response> {
  const eintraege: SuchEintrag[] = (await alleArtikel(sprache)).map((a) => ({
    titel: a.data.titel,
    pfad: artikelPfad(a),
    datum: datumText(a.data.datum, sprache),
    frage: a.data.frage ?? "",
    zusammenfassung: a.data.zusammenfassung,
    schlagworte: SCHLAGWORT_ARTEN.flatMap((art) => schlagwortWerte(a, art.schluessel)),
    text: klartext(a.body ?? ""),
    entwurf: istEntwurf(a),
  }));
  return new Response(JSON.stringify(eintraege), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
