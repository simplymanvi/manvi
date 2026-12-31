import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { getStory } from "@/lib/stories";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const story = getStory("exhibition-skovgaard")!;
const { wide, tall } = story.backdrop;

export default function NotFound() {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-paper">
        <picture>
          <source media="(orientation: portrait)" srcSet={tall.srcSet} sizes="100vw" />
          <img
            src={wide.src}
            srcSet={wide.srcSet}
            sizes="100vw"
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover object-[50%_25%]"
            style={{ backgroundColor: wide.colour }}
          />
        </picture>
      </div>
      <main className="flex min-h-svh flex-col justify-between px-safe pt-[calc(var(--bar)+0.75rem)] pb-[max(var(--edge),env(safe-area-inset-bottom))] text-white mix-blend-difference md:pt-(--bar)">
        <div>
          <h1 className="caps">Page not found</h1>
          <p className="opacity-60">This address leads nowhere. The story may have moved.</p>
          <p className="mt-4 flex gap-x-3">
            <Link href="/" className="link">
              Back to images
            </Link>
            <Link href="/work" className="link">
              Index
            </Link>
          </p>
        </div>
        <Link href={`/work/${story.slug}`} className="block w-fit">
          <span className="caps block">{story.publication}</span>
          <span className="block opacity-60">{story.title}</span>
        </Link>
      </main>
    </ViewTransition>
  );
}
