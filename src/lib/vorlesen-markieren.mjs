// Markiert im Inhalt einer Seite die Blöcke, die beim Vorlesen gesprochen werden: Überschriften, Absätze und
// Listenpunkte bekommen das Attribut aus vorlesen-regeln.mjs mit ihrer laufenden Nummer. Tabellen, Code, Bilder und
// die Abschnitte aus VORLESEN_OHNE bleiben stumm, Absätze ohne Text (etwa nur ein Bild) ebenso. Ein Listenpunkt mit
// eigenen Absätzen oder einer Unterliste wird nicht selbst markiert, sondern seine Teile.
// Dazu bekommt jedes stumme Element der obersten Ebene eine eigene laufende Nummer (VORLESEN_STUMM_ATTRIBUT): ein Absatz
// nur aus Bildern, eine Tabelle, ein Codeblock oder eine eingebettete Komponente (die eine Hülle bekommt). Daran hängt die
// Redaktion ihre Vorlesetexte; der Spieler hebt das Element hervor, solange sein Vorlesetext klingt. Die Redaktion zählt
// im Editor nach derselben Regel (redaktion/frontend/src/editor/vorlesetexte.ts).
// Erweiterung für den Markdown-Prozessor des Baus (astro.config.mjs, markdown.processor); sie läuft einmal je Seite
// vor allen anderen Schritten über den ganzen Baum, weil die Nummern der Reihenfolge im Text folgen.
import { VORLESEN_ATTRIBUT, VORLESEN_HUELLE, VORLESEN_OHNE, VORLESEN_STUMM, VORLESEN_STUMM_ATTRIBUT } from "./vorlesen-regeln.mjs";

const UEBERSCHRIFT = /^h([1-6])$/;
const BLOCK = new Set(["p", "ul", "ol", "blockquote", "div", ...VORLESEN_STUMM]);

function text(knoten) {
  if (knoten.type === "text") return knoten.value;
  return (knoten.children ?? []).map(text).join("");
}

function markieren(baum, markiere) {
  let nummer = 0;
  // Ebene der Überschrift, mit der ein stummer Abschnitt beginnt; 0, solange gesprochen wird
  let stummAb = 0;

  const gehen = (knoten) => {
    for (const kind of knoten.children ?? []) {
      if (kind.type !== "element") continue;
      const ebene = Number(UEBERSCHRIFT.exec(kind.tagName)?.[1] ?? 0);
      if (ebene) {
        const titel = text(kind).trim();
        if (stummAb && ebene <= stummAb) stummAb = 0;
        if (!stummAb && VORLESEN_OHNE.includes(titel.toLowerCase())) stummAb = ebene;
        if (!stummAb && titel) markiere(kind, nummer++);
        continue;
      }
      if (stummAb || VORLESEN_STUMM.includes(kind.tagName)) continue;
      if (kind.tagName === "p") {
        if (text(kind).trim()) markiere(kind, nummer++);
      } else if (kind.tagName === "li" && !kind.children.some((k) => k.type === "element" && BLOCK.has(k.tagName))) {
        if (text(kind).trim()) markiere(kind, nummer++);
      } else {
        gehen(kind);
      }
    }
  };

  gehen(baum);
}

// Ein Absatz zählt als Bild, wenn er nur Bilder enthält (ein Bild oder mehrere ohne Text dazwischen)
function nurBilder(p) {
  const kinder = p.children ?? [];
  return kinder.some((k) => k.type === "element" && k.tagName === "img")
    && kinder.every((k) => (k.type === "text" ? !k.value.trim() : k.type === "element" && k.tagName === "img"));
}

const STUMM_ELEMENTE = new Set(["table", "pre", "figure", "img", "picture", "svg"]);

function stummeMarkieren(baum, ctx) {
  let nummer = 0;
  for (const kind of [...(baum.children ?? [])]) {
    if (kind.type === "mdxJsxFlowElement") {
      ctx.wrapNode(kind, { type: "element", tagName: "div",
                           properties: { className: [VORLESEN_HUELLE], [VORLESEN_STUMM_ATTRIBUT]: String(nummer++) }, children: [] });
    } else if (kind.type === "element" && (STUMM_ELEMENTE.has(kind.tagName) || (kind.tagName === "p" && nurBilder(kind)))) {
      ctx.setProperty(kind, VORLESEN_STUMM_ATTRIBUT, String(nummer++));
    }
  }
}

export default function vorlesenMarkieren() {
  return {
    name: "vorlesen",
    before(baum, ctx) {
      markieren(baum, (element, nummer) => ctx.setProperty(element, VORLESEN_ATTRIBUT, String(nummer)));
      stummeMarkieren(baum, ctx);
    },
  };
}
