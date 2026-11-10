// Verweise innerhalb der Seite: jeder Weg bekommt den Unterpfad der Veröffentlichung (astro.config.mjs, base) vorn.
// Den Vorsatz einer weiteren Sprache setzt lib/sprache.ts (sprachPfad).

const BASIS = import.meta.env.BASE_URL.replace(/\/$/, "");

export function pfad(weg: string): string {
  return `${BASIS}${weg.startsWith("/") ? weg : `/${weg}`}`;
}

// Ist das Ziel (ein fertiger Pfad) die aktuelle Seite oder liegt sie darunter? Eine Startseite gilt nur für sich selbst.
export function istAktiv(ziel: string, aktuell: string, startseite: boolean): boolean {
  return startseite ? aktuell === ziel : aktuell.startsWith(ziel);
}
