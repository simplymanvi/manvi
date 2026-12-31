import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { StoryFrames } from "@/app/components/story-frames";
import { StoryViewer } from "@/app/components/story-viewer";
import { filmSources, getStory, neighbours, stories, storyLabel } from "@/lib/stories";

export const dynamicParams = false;

export function generateStaticParams() {
  return stories.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) return {};
  const label = storyLabel(story.publication, story.title);
  const cover = story.frames[0];
  return {
    title: label,
    description: `${label}, styled by Manvi Bhatnagar.`,
    openGraph: { images: cover ? [{ url: cover.src }] : undefined },
  };
}

export default async function StoryPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) notFound();

  const label = storyLabel(story.publication, story.title);
  const { next } = neighbours(story.slug);
  const films = story.films.map((film) => ({ id: `${story.slug}-${film}`, ...filmSources(story, film) }));
  const details = [
    { term: "Publication", value: story.publication },
    { term: "Type", value: story.category },
    ...(story.year ? [{ term: "Year", value: String(story.year) }] : []),
    { term: story.role, value: "Manvi Bhatnagar" },
    ...story.credits.map((credit) => ({ term: credit.role, value: credit.name })),
  ];

  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      <main className="grid-8 gap-y-10 px-safe pt-(--bar) pb-[calc(var(--edge)*3)] md:h-dvh md:pb-(--edge)">
        <header className="col-span-full flex flex-col md:col-span-2 md:h-full">
          <h1>
            <span className="caps block">{story.title}</span>
            <span className="block text-muted">{story.title === story.publication ? story.category : story.publication}</span>
          </h1>
          <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 md:mt-auto">
            {details.map((detail) => (
              <div key={`${detail.term}-${detail.value}`} className="contents">
                <dt className="text-muted">{detail.term}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-muted">
            Next story{" "}
            <Link href={`/work/${next.slug}`} className="link text-ink">
              {storyLabel(next.publication, next.title)}
            </Link>
          </p>
        </header>

        <section aria-label={label} className="col-span-full hidden min-h-0 md:col-span-3 md:col-start-3 md:block lg:col-span-6 lg:col-start-3">
          <StoryViewer slug={story.slug} label={label} frames={story.frames} films={films} />
        </section>

        <StoryFrames label={label} frames={story.frames} films={films} />
      </main>
    </ViewTransition>
  );
}
