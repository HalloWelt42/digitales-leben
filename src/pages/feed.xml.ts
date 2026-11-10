// Feed der Hauptsprache (Aufbau: lib/feed.ts)
import type { APIContext } from "astro";
import { feed } from "../lib/feed";
import { HAUPTSPRACHE } from "../lib/sprache";

export function GET(context: APIContext) {
  return feed(HAUPTSPRACHE, context.site);
}
