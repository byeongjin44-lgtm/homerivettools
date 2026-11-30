import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BLOG_DIR, blogPath, getAllPosts } from "@/lib/blog";
import { TOOLS } from "@/lib/site-config";
import sitemap from "./sitemap";

// public/_redirects (Cloudflare Pages): old size-only posts moved into each calculator's table.
const rules = fs
  .readFileSync(path.join(process.cwd(), "public", "_redirects"), "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => l.split(/\s+/));

describe("redirects", () => {
  it("are permanent, one per line, with no duplicate sources", () => {
    expect(rules.length).toBeGreaterThan(0);
    for (const r of rules) expect(r, r.join(" ")).toHaveLength(3);
    for (const [, , status] of rules) expect(status).toBe("301");
    const sources = rules.map((r) => r[0]);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it("only redirect posts that no longer exist, to pages that do", () => {
    const posts = getAllPosts().map((p) => blogPath(p.slug));
    const targets = [...TOOLS.map((t) => t.path), ...posts];
    const urls = sitemap().map((e) => new URL(e.url).pathname);
    for (const [from, to] of rules) {
      expect(from).toMatch(/^\/blog\/[a-z0-9-]+$/);
      expect(fs.existsSync(path.join(BLOG_DIR, `${from.slice("/blog/".length)}.json`)), from).toBe(false);
      expect(urls, from).not.toContain(from);
      expect(targets, `${from} -> ${to}`).toContain(to);
    }
  });

  it("are not linked from any remaining post", () => {
    const sources = new Set(rules.map((r) => r[0]));
    for (const file of fs.readdirSync(BLOG_DIR)) {
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
      for (const m of raw.matchAll(/\]\((\/blog\/[a-z0-9-]+)\)/g)) expect(sources.has(m[1]), `${file} links ${m[1]}`).toBe(false);
    }
  });
});
