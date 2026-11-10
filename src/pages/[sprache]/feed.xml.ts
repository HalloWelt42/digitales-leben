// Feed jeder weiteren Sprache unter /<code>/feed.xml (Aufbau: lib/feed.ts)
import type { APIContext } from "astro";
import { feed } from "../../lib/feed";
import { weitereSprachenPfade } from "../../lib/sprache";

export function getStaticPaths() {
  return weitereSprachenPfade();
}

export function GET(context: APIContext) {
  return feed(context.params.sprache!, context.site);
}
