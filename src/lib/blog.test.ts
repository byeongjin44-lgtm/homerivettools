import { describe, expect, it } from "vitest";
import { type BlogPost, getAllPosts, getRelatedPosts, parseInline, postText, validatePost } from "@/lib/blog";

const valid = {
  slug: "example-post",
  title: "How much paint for a 12 by 15 room",
  description: "A description that is comfortably longer than fifty characters in total.",
  published: "2026-11-02",
  relatedTool: "paint-calculator",
  sources: [{ title: "Sherwin-Williams paint calculator", url: "https://www.sherwin-williams.com/" }],
  calculations: [{ calculator: "paint-calculator", input: { lengthFt: 12, widthFt: 15 } }],
  body: [
    { type: "p", text: "A 12 × 15 ft room with 8 ft walls needs 3 gallons for two coats." },
    { type: "ul", items: ["Check the coverage printed on the can.", "b"] },
  ],
};

describe("validatePost", () => {
  it("accepts a valid post", () => {
    expect(validatePost(valid, "example-post").slug).toBe("example-post");
  });

  it.each([
    ["slug mismatch", { ...valid }, "other-slug"],
    ["bad slug", { ...valid, slug: "Bad Slug" }, undefined],
    ["short description", { ...valid, description: "too short" }, undefined],
    ["bad date", { ...valid, published: "02/11/2026" }, undefined],
    ["unknown tool", { ...valid, relatedTool: "image-resizer" }, undefined],
    ["empty body", { ...valid, body: [] }, undefined],
    ["unknown block", { ...valid, body: [{ type: "html", text: "<b>x</b>" }] }, undefined],
    ["empty list", { ...valid, body: [{ type: "ul", items: [] }] }, undefined],
    ["no sources", { ...valid, sources: [] }, undefined],
    ["http source", { ...valid, sources: [{ title: "x", url: "http://example.com" }] }, undefined],
    ["table without head", { ...valid, body: [...valid.body, { type: "table", head: [], rows: [["a"]] }] }, undefined],
    ["table without rows", { ...valid, body: [...valid.body, { type: "table", head: ["a"], rows: [] }] }, undefined],
    ["table row too short", { ...valid, body: [...valid.body, { type: "table", head: ["a", "b"], rows: [["1"]] }] }, undefined],
    ["table row too long", { ...valid, body: [...valid.body, { type: "table", head: ["a"], rows: [["1", "2"]] }] }, undefined],
    ["table empty cell", { ...valid, body: [...valid.body, { type: "table", head: ["a", "b"], rows: [["1", " "]] }] }, undefined],
    ["table number cell", { ...valid, body: [...valid.body, { type: "table", head: ["a"], rows: [[3]] }] }, undefined],
    ["table empty caption", { ...valid, body: [...valid.body, { type: "table", caption: "", head: ["a"], rows: [["1"]] }] }, undefined],
  ])("rejects %s", (_name, data, slug) => {
    expect(() => validatePost(data, slug)).toThrow(/Invalid blog post/);
  });

  it("rejects a forbidden topic anywhere in the post", () => {
    const post = { ...valid, body: [...valid.body, { type: "h2", text: "Moving the circuit breaker" }] };
    expect(() => validatePost(post)).toThrow(/forbidden topic.*circuit breaker/);
  });

  it("requires a manufacturer-label reminder", () => {
    const post = { ...valid, body: [{ type: "p", text: "A 12 × 15 ft room needs 3 gallons." }] };
    expect(() => validatePost(post)).toThrow(/manufacturer/);
  });

  it("rejects a post whose number differs from the calculator", () => {
    const post = { ...valid, body: [{ type: "p", text: "You need 4 gallons. Check the label on the can." }] };
    expect(() => validatePost(post)).toThrow(/"3 gallons".*does not appear/);
  });

  it("does not accept the number inside a bigger number", () => {
    const post = { ...valid, body: [{ type: "p", text: "Spend 13 dollars or 2.3 hours. Check the label on the can." }] };
    expect(() => validatePost(post)).toThrow(/does not appear/);
  });

  it("rejects invalid calculation input", () => {
    const post = { ...valid, calculations: [{ calculator: "paint-calculator", input: { coats: "many" } }] };
    expect(() => validatePost(post)).toThrow(/input is invalid/);
  });
});

describe("table blocks", () => {
  const table = {
    type: "table",
    caption: "Paint for common room sizes",
    head: ["Room", "Gallons"],
    rows: [
      ["12 × 15 ft", "3"],
      ["[10 × 10 ft](/paint-calculator)", "2"],
    ],
  };
  const tableOnly = (t: object) => ({
    ...valid,
    body: [{ type: "p", text: "Check the coverage printed on the can." }, t],
  });

  it("accepts a valid table, with or without a caption", () => {
    expect(validatePost(tableOnly(table)).body[1]).toEqual(table);
    expect(() => validatePost(tableOnly({ type: "table", head: table.head, rows: table.rows }))).not.toThrow();
  });

  it("finds calculator numbers inside table cells", () => {
    // The only "3" (gallons) in this post is in a table cell.
    expect(() => validatePost(tableOnly(table))).not.toThrow();
    const wrong = { ...table, rows: [["12 × 15 ft", "4"]] };
    expect(() => validatePost(tableOnly(wrong))).toThrow(/does not appear/);
  });

  it("checks table text for forbidden topics", () => {
    expect(() => validatePost(tableOnly({ ...table, head: ["Room", "Wiring"] }))).toThrow(/forbidden topic.*wiring/);
    expect(() => validatePost(tableOnly({ ...table, caption: "Asbestos check" }))).toThrow(/forbidden topic.*asbestos/);
    expect(() => validatePost(tableOnly({ ...table, rows: [["3", "near the circuit breaker"]] }))).toThrow(/circuit breaker/);
  });

  it("counts a manufacturer reminder inside a table", () => {
    const post = {
      ...valid,
      body: [{ type: "table", head: ["Room", "Gallons"], rows: [["12 × 15 ft", "3 (see the product label)"]] }],
    };
    expect(() => validatePost(post)).not.toThrow();
    const noNote = { ...post, body: [{ type: "table", head: ["Room", "Gallons"], rows: [["12 × 15 ft", "3"]] }] };
    expect(() => validatePost(noNote)).toThrow(/manufacturer/);
  });
});

describe("postText", () => {
  it("joins title, description and all block text", () => {
    expect(postText(valid as never)).toContain("Check the coverage printed on the can.");
  });
});

describe("parseInline", () => {
  it("splits text, inline code and links", () => {
    expect(parseInline("Use `0.60` in the [calculator](/concrete-calculator).")).toEqual([
      { kind: "text", value: "Use " },
      { kind: "code", value: "0.60" },
      { kind: "text", value: " in the " },
      { kind: "link", value: "calculator", href: "/concrete-calculator" },
      { kind: "text", value: "." },
    ]);
  });
});

describe("content/blog", () => {
  it("every post file is valid, newest first", () => {
    const posts = getAllPosts();
    for (let i = 1; i < posts.length; i++) expect(posts[i - 1].published >= posts[i].published).toBe(true);
  });

  it("hides posts dated in the future", () => {
    expect(getAllPosts("1999-01-01")).toEqual([]);
  });

  it("every real post gets related guides that never include itself", () => {
    const posts = getAllPosts();
    for (const post of posts) {
      const related = getRelatedPosts(post, 3, posts);
      expect(related.length).toBe(Math.min(3, posts.length - 1));
      expect(related.map((p) => p.slug)).not.toContain(post.slug);
    }
  });
});

describe("getRelatedPosts", () => {
  const mk = (slug: string, relatedTool?: string): BlogPost =>
    ({ slug, title: slug, description: "x".repeat(50), published: "2026-11-01", relatedTool, sources: [], body: [] }) as unknown as BlogPost;

  it("orders same calculator, then same category, then the rest; never the post itself", () => {
    // paint and tile share "Walls & Floors"; concrete is "Concrete & Landscaping".
    const posts = [mk("a", "concrete-calculator"), mk("b", "tile-calculator"), mk("c", "paint-calculator"), mk("d"), mk("self", "paint-calculator")];
    const self = posts[4];
    expect(getRelatedPosts(self, 3, posts).map((p) => p.slug)).toEqual(["c", "b", "a"]);
    expect(getRelatedPosts(self, 10, posts).map((p) => p.slug)).toEqual(["c", "b", "a", "d"]);
  });

  it("returns nothing when the post is the only one", () => {
    expect(getRelatedPosts(mk("solo"), 3, [mk("solo")])).toEqual([]);
  });
});
