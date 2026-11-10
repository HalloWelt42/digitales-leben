// Bausteine des Artikelaufbaus, die Schema, Seiten und Suche gemeinsam nutzen: Artikelarten, Schlagworte und
// Nachträge. Neue Arten kommen nur hier hinzu, ihre Namen je Sprache in die Wörterdateien (src/woerter, Abschnitte
// artikelarten, gliederung, schlagwortarten, nachtragarten).

// Artikelarten. Messung und Vergleich haben eine feste Gliederung: eine Frage in den Angaben und die Zwischen-
// überschriften aus der Wörterdatei der Sprache des Artikels (gliederung.<art>) in dieser Reihenfolge, geprüft beim Bau.
// Die übrigen Arten gliedern frei, die Frage ist dort optional.
export const ARTIKEL_ARTEN = [
  { schluessel: "grundlagen", festeGliederung: false },
  { schluessel: "erfahrung", festeGliederung: false },
  { schluessel: "anleitung", festeGliederung: false },
  { schluessel: "messung", festeGliederung: true },
  { schluessel: "vergleich", festeGliederung: true },
] as const;

export type ArtikelArt = (typeof ARTIKEL_ARTEN)[number]["schluessel"];

export function artikelArt(schluessel: ArtikelArt) {
  return ARTIKEL_ARTEN.find((a) => a.schluessel === schluessel)!;
}

// Freie Schlagworte: Listen in den Angaben eines Artikels unter "schlagworte"
export const FREIE_SCHLAGWORTE = [
  { schluessel: "thema" },
  { schluessel: "modell" },
  { schluessel: "faehigkeit" },
  { schluessel: "geraet" },
] as const;

export type FreiesSchlagwort = (typeof FREIE_SCHLAGWORTE)[number]["schluessel"];

// Alle Arten von Schlagworten mit Übersicht: die Artikelart (aus der Angabe "art") und die freien
export const SCHLAGWORT_ARTEN = [{ schluessel: "art" }, ...FREIE_SCHLAGWORTE] as const;

export type SchlagwortArt = (typeof SCHLAGWORT_ARTEN)[number]["schluessel"];

export const NACHTRAG_ARTEN = [
  { schluessel: "korrektur" },
  { schluessel: "erweiterung" },
] as const;

export type NachtragArt = (typeof NACHTRAG_ARTEN)[number]["schluessel"];

// Kennung für Adressen: klein, Umlaute ausgeschrieben, alles andere als Bindestrich
export function kennung(wert: string): string {
  return wert
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
