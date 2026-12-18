import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { PlainEmail } from "@/components/PlainEmail";
import { pageMetadata } from "@/lib/page-metadata";
import { OPERATOR_LOCATION, OPERATOR_NAME, SITE_NAME, TOOLS } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: `About — ${SITE_NAME}`,
  description: `Who runs ${SITE_NAME}, why it exists, where the numbers in its ${TOOLS.length} material calculators come from, and how to report a mistake.`,
  path: "/about",
});

/** Shown at the top of the page; change it whenever the text below changes. */
const ABOUT_LAST_UPDATED = "2026-12-18";

const linkClass = "font-medium text-zinc-900 underline dark:text-zinc-50";
const h2Class = "mt-6 text-xl font-semibold text-zinc-900 dark:text-zinc-50";

export default function AboutPage() {
  return (
    <Container className="flex flex-1 flex-col gap-4 py-12 leading-7 text-zinc-700 dark:text-zinc-300">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">About {SITE_NAME}</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Last updated: {ABOUT_LAST_UPDATED}</p>

      <h2 className={h2Class}>Who runs this site</h2>
      <p>
        {SITE_NAME} is built and run by {OPERATOR_NAME}, an independent publisher based in {OPERATOR_LOCATION}.
        It is not a company, a store or a team of writers. One person maintains the calculators, checks the
        sources, approves every guide before it goes live and reads the email that comes in. {SITE_NAME} does not
        sell building materials. The site is free to use and is supported by the ads shown on its pages.
      </p>

      <h2 className={h2Class}>Why it exists</h2>
      <p>
        Buying the wrong amount of material is one of the most common and most expensive mistakes in a home or
        garden project. Buy too little and you make a second trip to the store, wait for another delivery, or end
        up with a second batch of paint or tile that does not quite match the first. Buy too much and you pay for
        bags, boxes and rolls that sit in the garage, or for a restocking fee to return them.
      </p>
      <p>
        Manufacturers and stores do publish calculators, but each one is built around its own products: a paint
        brand&apos;s calculator assumes its own coverage, a concrete brand&apos;s assumes its own bag yield. Many
        also hide the formula, so you cannot tell what was assumed. {SITE_NAME} is meant to be one neutral place
        where every calculator shows its formula, explains each step in plain words and links to the published
        figures it uses, so you can check the math and adjust it for the product you actually buy.
      </p>

      <h2 className={h2Class}>What is on the site</h2>
      <p>There are {TOOLS.length} free calculators, each with its own page:</p>
      <ul className="list-disc pl-5">
        {TOOLS.map((tool) => (
          <li key={tool.slug}>
            <Link href={tool.path} className={linkClass}>
              {tool.name}
            </Link>{" "}
            — {tool.shortDescription}
          </li>
        ))}
      </ul>
      <p>
        The{" "}
        <Link href="/blog" className={linkClass}>
          guides
        </Link>{" "}
        work through common project sizes, such as how much paint a 12 × 12 ft room needs or how many bags of
        concrete a 10 × 10 ft slab takes, and explain the choices that change the answer.
      </p>

      <h2 className={h2Class}>How the numbers are made</h2>
      <p>
        Every result on {SITE_NAME} comes from a fixed formula written in code. Nothing is guessed or generated on
        the fly. The constants in those formulas — how many square feet a gallon of paint covers, how many cubic
        feet an 80 lb bag of concrete mix yields, how much extra tile to buy for cuts — are taken from
        manufacturer data sheets and from public agencies such as university extension services and the U.S.
        Department of Energy.
      </p>
      <p>
        Each formula is pinned by worked examples from the approved formula table that run as automated tests, so a
        change that alters a result is caught before it reaches the site. The example on each calculator page and
        the tables of common sizes are computed from the same code when the site is built, rather than typed in.
      </p>
      <p>
        Guides are drafted with the help of automated writing tools, working from the calculator output, and each
        one is read and approved before it is published. Every number in a guide is produced by the calculator
        code, and the site re-checks those numbers every time it is built: if a guide shows a figure the
        calculator would not produce, the build fails and the guide does not go out. Every guide lists its
        sources and reminds you to check the product label.
      </p>

      <h2 className={h2Class}>Sources by calculator</h2>
      <p>These are the published figures each calculator relies on. Each calculator page links to them as well.</p>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {TOOLS.map((tool) => (
          <li key={tool.slug}>
            <span className="font-medium text-zinc-900 dark:text-zinc-50">{tool.name}:</span>{" "}
            {tool.sources.map((source, i) => (
              <span key={source.url}>
                {i > 0 && "; "}
                <a href={source.url} className={linkClass} rel="noopener noreferrer" target="_blank">
                  {source.title}
                </a>
              </span>
            ))}
          </li>
        ))}
      </ul>

      <h2 className={h2Class}>Editorial policy</h2>
      <p>
        {SITE_NAME} covers one thing: how much material to buy. The calculators and guides estimate quantities of
        paint, concrete mix, tile, flooring, mulch and soil, wallpaper, gravel and sand, deck boards and
        insulation, and explain how those estimates work.
      </p>
      <p>
        The site deliberately does not cover electrical work, gas work, structural questions such as how a deck or
        wall is supported, work on a roof, plumbing, hazardous materials, or local codes and permits. Those need a
        licensed professional or your local building department, not a material calculator.
      </p>
      <p>
        All results are estimates for planning a purchase. Products differ, so always check the coverage, yield or
        R-value printed on the label of the product you buy. Where a calculator has a field for it, type the label
        value in and the result updates. Brand names appear only because their published figures are the source
        of a number.
      </p>
      <p>
        There is no sign-up and no login. The numbers you enter are calculated in your own browser and are not
        sent to the site&apos;s servers. All calculators use US customary units — feet, inches, gallons, pounds
        and cubic yards — and common US package sizes.
      </p>

      <h2 className={h2Class}>Corrections</h2>
      <p>
        If you find a mistake in a calculator or a guide — a wrong figure, a broken source link, or a project the
        calculators handle badly — please email <PlainEmail /> or use the{" "}
        <Link href="/contact" className={linkClass}>
          contact page
        </Link>
        . Reports are checked against the source. Confirmed errors are fixed in the code, so the calculator and
        every guide that uses it change together, and a corrected guide shows an &quot;Updated&quot; date.
      </p>

      <h2 className={h2Class}>Contact</h2>
      <p>
        Email: <PlainEmail />
      </p>
    </Container>
  );
}
