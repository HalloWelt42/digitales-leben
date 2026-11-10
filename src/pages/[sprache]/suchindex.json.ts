// Suchindex jeder weiteren Sprache unter /<code>/suchindex.json, nur mit ihren Artikeln (Aufbau: lib/suchindex.ts)
import type { APIRoute } from "astro";
import { suchindex } from "../../lib/suchindex";
import { weitereSprachenPfade } from "../../lib/sprache";

export function getStaticPaths() {
  return weitereSprachenPfade();
}

export const GET: APIRoute = ({ params }) => suchindex(params.sprache!);
