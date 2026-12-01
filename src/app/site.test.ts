import { describe, expect, it } from "vitest";
import { ADSENSE_CLIENT, SITE_DESCRIPTION, SITE_URL, TOOLS, TOOL_CATEGORIES, adsTxt } from "@/lib/site-config";
import { CALCULATORS, runCalculator } from "@/lib/calc/registry";
import { CALCULATOR_CONTENT, quickTableCells } from "@/lib/calculator-content";
import { findForbiddenTopics } from "@/lib/content-policy";
import { ogImageKey, ogImagePath } from "@/lib/og";
import { pageMetadata } from "@/lib/page-metadata";
import sitemap from "./sitemap";
import robots from "./robots";
import { generateStaticParams } from "./[calculator]/page";

describe("site", () => {
  it("has exactly one tool page, one calculator and one content entry per slug", () => {
    const slugs = TOOLS.map((t) => t.slug).sort();
    expect(slugs).toHaveLength(10);
    expect(CALCULATORS.map((c) => c.slug).sort()).toEqual(slugs);
    expect(Object.keys(CALCULATOR_CONTENT).sort()).toEqual(slugs);
    expect(generateStaticParams().map((p) => p.calculator).sort()).toEqual(slugs);
  });

  it("keeps meta descriptions within search engine limits (Bing flags over 160 characters)", () => {
    for (const d of [SITE_DESCRIPTION, ...TOOLS.map((t) => t.metaDescription)]) {
      expect(d.length, d).toBeGreaterThanOrEqual(50);
      expect(d.length, d).toBeLessThanOrEqual(160);
    }
  });

  it("cites https sources for every calculator", () => {
    for (const t of TOOLS) {
      expect(t.sources.length, t.slug).toBeGreaterThan(0);
      for (const s of t.sources) expect(s.url).toMatch(/^https:\/\//);
    }
  });

  it("uses valid categories and related slugs", () => {
    for (const t of TOOLS) {
      expect(TOOL_CATEGORIES).toContain(t.category);
      for (const r of t.related) expect(TOOLS.map((x) => x.slug)).toContain(r);
    }
  });

  it("lists every page in the sitemap", () => {
    const urls = sitemap().map((e) => e.url);
    for (const t of TOOLS) expect(urls).toContain(`${SITE_URL}${t.path}`);
    expect(urls).toContain(`${SITE_URL}/blog`);
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it("serves ads.txt for the configured publisher", () => {
    expect(adsTxt()).toBe(`google.com, ${ADSENSE_CLIENT!.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);
  });

  it("keeps calculator page text within the content policy", () => {
    for (const [slug, c] of Object.entries(CALCULATOR_CONTENT)) {
      const table = c.quickTable
        ? [c.quickTable.heading, c.quickTable.intro, ...c.quickTable.rows.map((r) => r.label), ...(c.quickTable.columnLabels ?? [])]
        : [];
      const text = [...(c.measure ?? []), ...c.howItWorks, ...c.tips, ...c.faq.flatMap((f) => [f.q, f.a]), c.scope ?? "", ...table].join("\n");
      expect(findForbiddenTopics(text), slug).toEqual([]);
    }
  });
});

describe("quick-reference tables", () => {
  it("exist on every calculator page", () => {
    for (const t of TOOLS) expect(CALCULATOR_CONTENT[t.slug].quickTable, t.slug).toBeDefined();
  });

  it("show exactly what the calculator code returns for each row", () => {
    for (const [slug, c] of Object.entries(CALCULATOR_CONTENT)) {
      if (!c.quickTable) continue;
      const { headers, rows } = quickTableCells(slug, c.quickTable);
      expect(headers).toHaveLength(c.quickTable.columns.length);
      if (c.quickTable.columnLabels) expect(c.quickTable.columnLabels).toHaveLength(c.quickTable.columns.length);
      c.quickTable.rows.forEach((input, i) => {
        const results = runCalculator(slug, input.input);
        for (const cell of rows[i].cells) expect(cell.value, `${slug} ${input.label}`).toBe(results.find((r) => r.key === cell.key)!.value);
      });
    }
  });

  // Hand-worked from the formulas in the approved table, independent of the calculator code.
  const cell = (slug: string, label: string, key: string) => {
    const { rows } = quickTableCells(slug, CALCULATOR_CONTENT[slug].quickTable!);
    const row = rows.find((r) => r.label === label);
    if (!row) throw new Error(`${slug} has no row "${label}"`);
    return row.cells.find((c) => c.key === key)!.text;
  };

  it("match hand-worked examples of the sizes the old size-only posts covered", () => {
    // 12 × 12 × 4 in = 48 cu ft = 1.78 cu yd; 48 ÷ 0.60 = 80 bags of 80 lb.
    expect(cell("concrete-calculator", "12 × 12 ft, 4 in thick", "bags")).toBe("80");
    expect(cell("concrete-calculator", "12 × 12 ft, 4 in thick", "cuYd")).toBe("1.78");
    // 4 × 4 × 4 in = 5.33 cu ft ÷ 0.60 = 8.9 → 9 bags.
    expect(cell("concrete-calculator", "4 × 4 ft, 4 in thick", "bags")).toBe("9");
    // 20 × 20 × 4 in = 133.3 cu ft = 4.94 cu yd.
    expect(cell("concrete-calculator", "20 × 20 ft, 4 in thick", "cuYd")).toBe("4.94");
    // (12 + 12) × 2 × 8 = 384 − 40 = 344 sq ft; × 2 coats ÷ 350 = 1.97 → 2 gallons.
    expect(cell("paint-calculator", "12 × 12 ft room", "paintableSqFt")).toBe("344");
    expect(cell("paint-calculator", "12 × 12 ft room", "gallons")).toBe("2");
    // 5 × 8 = 40 sq ft + 10% = 44 sq ft.
    expect(cell("tile-calculator", "5 × 8 ft", "neededSqFt")).toBe("44");
    // 10 × 10 = 100 sq ft + 7% = 107 sq ft ÷ 20 = 5.35 → 6 boxes.
    expect(cell("flooring-calculator", "10 × 10 ft", "neededSqFt")).toBe("107");
    expect(cell("flooring-calculator", "10 × 10 ft", "boxes")).toBe("6");
    // 4 × 8 × 12 in = 32 cu ft = 1.19 cu yd = 16 bags of 2 cu ft.
    expect(cell("mulch-calculator", "4 × 8 ft, 12 in deep", "cuYd")).toBe("1.19");
    expect(cell("mulch-calculator", "4 × 8 ft, 12 in deep", "bags")).toBe("16");
    // 10 × 20 × 3 in = 600 ÷ 324 = 1.85 cu yd = 50 cu ft = 25 bags.
    expect(cell("mulch-calculator", "10 × 20 ft, 3 in deep", "bags")).toBe("25");
    // (10 + 12) × 2 × 8 = 352 − 40 = 312 sq ft ÷ 25 = 12.5 → 13 single → 7 double rolls.
    expect(cell("wallpaper-calculator", "10 × 12 ft room", "doubleRolls")).toBe("7");
    // 12 ft = 144 in ÷ (5.5 + 3/16) = 25.3 → 26 rows of one 16 ft board.
    expect(cell("deck-board-calculator", "12 × 16 ft deck, 16 ft boards", "boards")).toBe("26");
    // R-38 ÷ 2.5 per inch = 15.2 in.
    expect(cell("insulation-calculator", "R-38, loose-fill (R-2.5 per inch)", "thicknessIn")).toBe("15.2");
    // 20 × 20 × 4 in = 1,600 ÷ 324 = 4.94 cu yd × 1.4 = 6.91 tons.
    expect(cell("gravel-calculator", "20 × 20 ft, 4 in deep", "tons")).toBe("6.91");
    expect(cell("square-footage-calculator", "24 × 24 ft", "sqFt")).toBe("576");
  });

  it("only use inputs and result columns the calculator code knows", () => {
    for (const [slug, c] of Object.entries(CALCULATOR_CONTENT)) {
      if (!c.quickTable) continue;
      for (const r of c.quickTable.rows) {
        const keys = runCalculator(slug, r.input).map((x) => x.key);
        for (const col of c.quickTable.columns) expect(keys, `${slug} ${r.label}`).toContain(col);
      }
    }
  });

  it("match the calculator for known sizes", () => {
    const sq = CALCULATOR_CONTENT["square-footage-calculator"];
    const row = sq.quickTable!.rows.find((r) => r.label === "12 × 60 ft")!;
    expect(runCalculator("square-footage-calculator", row.input)[0]).toMatchObject({ key: "sqFt", value: 720 });
    const faq = sq.faq.find((f) => f.q === "How many square feet is 12x60?")!;
    expect(faq.a).toContain("720 sq ft");
    const gravel = CALCULATOR_CONTENT["gravel-calculator"].faq.find((f) => f.q.startsWith("How do I convert cubic yards"))!;
    expect(gravel.a).toContain("1 cubic yard is 1.4 tons");
    expect(gravel.a).toContain("10 cubic yards are 14 tons");
  });

  // 2026-12: added FAQ answers. Hand-worked here, independent of the calculator code.
  it("match hand-worked numbers in the added FAQ answers", () => {
    const faq = (slug: string, start: string) => CALCULATOR_CONTENT[slug].faq.find((f) => f.q.startsWith(start))!.a;
    // 27 ÷ 0.5 = 54 bags; 27 ÷ 1 = 27 bags.
    expect(faq("gravel-calculator", "How many bags")).toContain("0.5 cu ft bags that is 54 bags");
    expect(faq("gravel-calculator", "How many bags")).toContain("1 cu ft bags 27 bags");
    // π × 5² = 78.54 sq ft; × 3 in ÷ 324 = 0.73 cu yd; × 1.4 = 1.02 tons.
    expect(faq("gravel-calculator", "How much gravel do I need for a round")).toContain("78.54 sq ft");
    expect(faq("gravel-calculator", "How much gravel do I need for a round")).toContain("0.73 cu yd");
    expect(faq("gravel-calculator", "How much gravel do I need for a round")).toContain("1.02 tons");
    // π × 5² = 78.54; π × 10² = 314.16; ½ × 6 × 4 = 12.
    expect(faq("square-footage-calculator", "What is the square footage of a circle")).toContain("78.54 sq ft");
    expect(faq("square-footage-calculator", "What is the square footage of a circle")).toContain("314.16 sq ft");
    expect(faq("square-footage-calculator", "How do I find the square footage of a triangle")).toContain("12 sq ft");
    // 12 × 24 ÷ 144 = 2 sq ft; 5 × 8 × 1.1 = 44 sq ft ÷ 2 = 22 tiles.
    expect(faq("tile-calculator", "How do I turn")).toContain("12 × 24 in tile 2 sq ft");
    expect(faq("tile-calculator", "How do I turn")).toContain("44 sq ft");
    expect(faq("tile-calculator", "How do I turn")).toContain("22 tiles");
    expect(faq("tile-calculator", "How much extra tile")).toContain("10%");
  });

  it("give the three most-searched calculators measuring steps", () => {
    for (const slug of ["gravel-calculator", "square-footage-calculator", "tile-calculator"]) {
      expect(CALCULATOR_CONTENT[slug].measure?.length, slug).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("share-preview images", () => {
  it("gives the homepage, each calculator and each post its own image; other pages share the homepage one", () => {
    expect(ogImageKey("/")).toBe("home");
    expect(ogImageKey("/about")).toBe("home");
    expect(ogImageKey("/blog")).toBe("home");
    expect(ogImageKey("/blog/how-much-paint")).toBe("blog-how-much-paint");
    for (const t of TOOLS) expect(ogImageKey(t.path)).toBe(t.slug);
  });

  it("puts an absolute 1200x630 image into Open Graph and Twitter metadata", () => {
    const meta = pageMetadata({ title: "T", description: "D", path: "/paint-calculator" });
    const og = meta.openGraph?.images as { url: string; width: number; height: number }[];
    expect(og[0]).toMatchObject({ url: `${SITE_URL}${ogImagePath("/paint-calculator")}`, width: 1200, height: 630 });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });
});
