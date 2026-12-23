// Boost-x entry reader. Anchor: cd886c3b49b2de132a4bdfef494b08c708fd8866
// Reads POSTS.json and prints a stable summary of the handed-in posts.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };

function asUrlList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((v): v is string => typeof v === "string");
  }
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).filter(
      (v): v is string => typeof v === "string",
    );
  }
  return [];
}

const seen = new Set<string>();
const posts = asUrlList(data.posts).filter((url) => {
  const ok = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(url);
  if (!ok || seen.has(url)) return false;
  seen.add(url);
  return true;
}).slice(0, 4);
const ids = posts.map((url) => {
  const match = url.match(/status\/(\d+)/);
  return match ? match[1] : "unknown";
});

console.log(`boost-x posts: ${posts.length}`);
for (let i = 0; i < posts.length; i++) {
  console.log(`${i + 1}. ${ids[i]} ${posts[i]}`);
}
