// Suchindex der Hauptsprache (Aufbau: lib/suchindex.ts)
import type { APIRoute } from "astro";
import { suchindex } from "../lib/suchindex";
import { HAUPTSPRACHE } from "../lib/sprache";

export const GET: APIRoute = () => suchindex(HAUPTSPRACHE);
