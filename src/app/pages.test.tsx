import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CONTACT_EMAIL, OPERATOR_LOCATION, OPERATOR_NAME, TOOLS, TOOL_CATEGORIES } from "@/lib/site-config";
import { findForbiddenTopics } from "@/lib/content-policy";
import { CATEGORY_GUIDANCE } from "@/lib/home-content";
import { PlainEmail, plainEmailHtml } from "@/components/PlainEmail";
import { Footer } from "@/components/layout/Footer";
import AboutPage from "./about/page";
import ContactPage from "./contact/page";
import PrivacyPage from "./privacy/page";
import TermsPage from "./terms/page";
import Home from "./page";

const visibleText = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

describe("plain-text contact email", () => {
  it("wraps the mailto link in Cloudflare's email_off comments", () => {
    expect(plainEmailHtml()).toBe(
      `<!--email_off--><a href="mailto:${CONTACT_EMAIL}" class="font-medium text-zinc-900 underline dark:text-zinc-50">${CONTACT_EMAIL}</a><!--/email_off-->`,
    );
    expect(plainEmailHtml("a<b@example.com", 'x"y')).not.toMatch(/a<b|x"y/);
  });

  it.each([
    ["About", <AboutPage key="a" />],
    ["Contact", <ContactPage key="c" />],
    ["Privacy", <PrivacyPage key="p" />],
    ["Terms", <TermsPage key="t" />],
    ["Footer", <Footer key="f" />],
    ["component", <PlainEmail key="e" />],
  ])("%s shows the address as plain text, outside Cloudflare's obfuscation", (_name, element) => {
    const html = renderToStaticMarkup(element);
    expect(html).toContain("<!--email_off-->");
    expect(html).toContain(`mailto:${CONTACT_EMAIL}`);
    expect(html).toContain(`>${CONTACT_EMAIL}</a><!--/email_off-->`);
  });
});

describe("About page", () => {
  const html = renderToStaticMarkup(<AboutPage />);
  const text = visibleText(html);

  it("names the operator and has no unfilled placeholder", () => {
    expect(OPERATOR_NAME).not.toMatch(/__/);
    expect(OPERATOR_LOCATION).not.toMatch(/__/);
    expect(text).toContain(`built and run by ${OPERATOR_NAME}, an independent publisher based in ${OPERATOR_LOCATION}.`);
  });

  it("lists every calculator's sources", () => {
    for (const t of TOOLS) for (const s of t.sources) expect(html, t.slug).toContain(`href="${s.url.replace(/&/g, "&amp;")}"`);
  });

  it("stays within the content policy", () => {
    expect(findForbiddenTopics(text)).toEqual([]);
  });
});

describe("homepage", () => {
  it("gives guidance for every calculator category", () => {
    for (const c of TOOL_CATEGORIES) expect(CATEGORY_GUIDANCE[c]?.length, c).toBeGreaterThanOrEqual(2);
  });

  it("stays within the content policy and links to About", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(findForbiddenTopics(visibleText(html))).toEqual([]);
    expect(html).toContain('href="/about"');
  });
});
