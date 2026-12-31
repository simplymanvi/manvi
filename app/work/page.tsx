import type { Metadata } from "next";
import { FilterList } from "@/app/components/filter-list";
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
    <>
      <main className="px-safe pt-(--bar) pb-[calc(var(--edge)*2)]">
        <h1 className="sr-only">Index</h1>
        <FilterList className="flex flex-wrap gap-x-3 pb-3 md:hidden" />
        <StoryList rows={rows} />
      </main>
    </>
  );
}
