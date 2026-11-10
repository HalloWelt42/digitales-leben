// Angaben zur Seite an einem Ort: Name, Beschreibung, Hauptnavigation, Farben für Browser und Startbildschirm.
// Die Farben entsprechen dem Grund der beiden Themen in styles/grund.css (--grund); welches gilt, regelt lib/thema.ts.
// Name, Marke, Leitsatz und Beschreibung gelten für die Hauptsprache (sprache); weitere Sprachen bringen ihre eigenen
// mit (lib/sprache.ts).
import type { Woerter } from "./sprache";

export const SEITE = {
  name: "Digitales Leben",
  kurzname: "Digitales Leben",
  // Wortmarke in der Kopfleiste: kräftiger und leiser Teil in Festbreitenschrift
  marke: { stark: "digitales", leise: "-leben" },
  leitsatz: "aus der echten Praxis",
  // Marke und Autor in einem; der Auftritt ist anonym, nie ein echter Name
  autor: "HalloWelt42",
  beschreibung:
    "Fachartikel über Software, Netz und Server, KI und Werkzeuge, mit Erfahrungen, Messungen und Vergleichen aus der eigenen Praxis.",
  sprache: "de",
  farbe: { dunkel: "#1d1b18", hell: "#faf8f4" },
} as const;

// Der Name eines Eintrags steht je Sprache in der Wörterdatei unter navigation.<schluessel>; der Weg gilt in jeder
// Sprache (lib/sprache.ts, sprachPfad).
export interface NavigationsEintrag {
  schluessel: keyof Woerter["navigation"];
  weg: string;
}

export const NAVIGATION: NavigationsEintrag[] = [
  { schluessel: "artikel", weg: "/" },
  { schluessel: "schlagworte", weg: "/schlagworte/" },
  { schluessel: "suche", weg: "/suche/" },
];
