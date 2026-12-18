import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { JsonLd } from "@/components/JsonLd";
import { ToolCard } from "@/components/ToolCard";
import { pageMetadata } from "@/lib/page-metadata";
import { blogPath, getAllPosts } from "@/lib/blog";
import { CATEGORY_GUIDANCE } from "@/lib/home-content";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  TOOLS,
  TOOL_GROUPS,
} from "@/lib/site-config";

export const metadata = pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" });

/** How many of the newest guides the homepage links to. */
const HOME_GUIDE_COUNT = 6;

export default function Home() {
  const guides = getAllPosts().slice(0, HOME_GUIDE_COUNT);
  return (
    <Container className="flex flex-1 flex-col gap-10 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          description: SITE_DESCRIPTION,
        }}
      />
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
          Free material calculators for home and garden projects
        </h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          {SITE_NAME} has {TOOLS.length} calculators that tell you how much paint, concrete, tile, flooring,
          mulch, wallpaper, gravel, deck boards and insulation to buy. Every formula is based on manufacturer
          or public-agency figures, cited on each page. No sign-up required.
        </p>
      </div>
      <section aria-labelledby="home-intro" className="flex max-w-3xl flex-col gap-3 leading-7 text-zinc-700 dark:text-zinc-300">
        <h2 id="home-intro" className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Buy the right amount the first time
        </h2>
        <p>
          Running out halfway through a job means another trip to the store and, for paint or tile, a risk that
          the new batch will not match. Buying far too much ties up money in leftovers. {SITE_NAME} is an
          independent site with one purpose: to help you work out how much material a home or garden project
          needs before you buy it.
        </p>
        <p>
          Each calculator asks only for measurements you can take with a tape measure, plus the coverage or
          yield printed on the product. It then shows the result, the formula behind it step by step, a worked
          example and a table of common sizes, along with links to the manufacturer or public-agency figures it
          is based on. Everything runs in your browser, and nothing you type is sent anywhere.
        </p>
        <p>
          The results are estimates for planning a purchase. Products differ, so check the label on the product
          you choose and use its figure where the calculator lets you.
        </p>
      </section>
      {TOOL_GROUPS.map((group) => (
        <section key={group.category} className="flex flex-col gap-4">
          <h2 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            {group.category}
          </h2>
          <div className="flex max-w-3xl flex-col gap-3 leading-7 text-zinc-700 dark:text-zinc-300">
            {CATEGORY_GUIDANCE[group.category].map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {group.tools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      ))}
      <section aria-labelledby="home-numbers" className="flex max-w-3xl flex-col gap-3 leading-7 text-zinc-700 dark:text-zinc-300">
        <h2 id="home-numbers" className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          How our numbers work
        </h2>
        <p>
          Every calculator is a fixed formula written in code, with its constants taken from manufacturer data
          sheets and public agencies such as university extension services and the U.S. Department of Energy.
          Fixed worked examples are run as automated tests, so a change that alters a result is caught before it
          reaches the site. The worked example and the table of common sizes on each page are computed from that
          same code, and every number in our guides is re-checked against it each time the site is built.
        </p>
        <p>
          The site covers material quantities only.{" "}
          <Link href="/about" className="font-medium text-zinc-900 underline dark:text-zinc-50">
            Read more about who runs {SITE_NAME}, where each figure comes from and how corrections are handled
          </Link>
          .
        </p>
      </section>
      {guides.length > 0 && (
        <section aria-labelledby="home-guides" className="flex flex-col gap-4">
          <h2
            id="home-guides"
            className="text-sm font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
          >
            Guides
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {guides.map((post) => (
              <li key={post.slug}>
                <Link
                  href={blogPath(post.slug)}
                  className="block rounded-lg border border-zinc-200 bg-white p-4 text-sm font-medium text-zinc-900 hover:border-zinc-900 hover:underline dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:border-zinc-50"
                >
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/blog" className="text-sm font-medium text-zinc-900 underline dark:text-zinc-50">
            All guides
          </Link>
        </section>
      )}
    </Container>
  );
}
