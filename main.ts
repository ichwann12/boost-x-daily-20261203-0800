// Boost-X daily entry (Node 22, standard library only).
//
// This program's only job is to hand the house the list of the four X posts
// that make up the entry: it reads POSTS.json next to this script, checks it
// is the list form {"posts": [...]} with one to four x.com status addresses,
// and writes the same JSON to the output directory. Nothing the program
// writes is scored — the house reads POSTS.json from the repository and the
// posts' reposts, quotes and likes from X itself.
//
// The four posts are quotes by @NurRintik123, each answering a different
// @makefunai pool post, each carrying make.fun and one of this account's
// play codes, and each pool post liked from the same account before submit.
//
// Local run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_BOT_DIR ?? join(scriptDir, 'output');
}

function loadPostList(): { raw: string; posts: string[] } {
  const raw = readFileSync(join(scriptDir, 'POSTS.json'), 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
    throw new Error('POSTS.json must be the list form {"posts": [...]}');
  }
  const posts = (parsed as { posts: unknown[] }).posts;
  if (posts.length < 1 || posts.length > 4) {
    throw new Error(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
  }
  const address = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/;
  for (const item of posts) {
    if (typeof item !== 'string' || !address.test(item)) {
      throw new Error(`not an X post address: ${String(item)}`);
    }
  }
  return { raw, posts: posts as string[] };
}

function main(): void {
  const { raw, posts } = loadPostList();
  const out = outputDir();
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'POSTS.json'), raw, 'utf8');
  console.log(`wrote ${posts.length} post addresses to ${join(out, 'POSTS.json')}`);
}

try {
  main();
} catch (err) {
  console.error(`entry failed: ${(err as Error).message}`);
  process.exit(1);
}
