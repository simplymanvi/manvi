import type { Metadata } from "next";
import { ViewTransition } from "react";
import { StoryList } from "@/app/components/story-list";
import { selects, stories } from "@/lib/stories";

export const metadata: Metadata = {
  title: "Index",
  description: "Every editorial, cover, campaign and personal story styled by Manvi Bhatnagar.",
};

const ordered = [...selects, ...stories.filter((story) => !selects.includes(story))];

const rows = ordered.map((story) => ({
  slug: story.slug,
  publication: story.publication,
  title: story.title,
  category: story.category,
  wide: story.backdrop.wide,
  tall: story.backdrop.tall,
}));

export default function IndexPage() {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      <main className="px-safe pt-[calc(var(--bar)+0.75rem)] pb-[calc(var(--edge)*2)] md:pt-(--bar)">
        <h1 className="sr-only">Index</h1>
        <StoryList rows={rows} />
      </main>
    </ViewTransition>
  );
}
