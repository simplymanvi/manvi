import Link from "next/link";
import { ViewTransition } from "react";
import { GalleryFrame } from "@/app/components/gallery-frame";
import type { Story } from "@/lib/stories";

type GalleryProps = {
  stories: Story[];
};

const rhythm = [5, 9, 6, 10, 4, 8, 11, 7, 3, 9, 6, 12];

export function Gallery({ stories }: GalleryProps) {
  return (
    <div className="gallery">
      {stories.map((story, storyPosition) => (
        <div key={story.slug} className="project" data-category={story.category}>
          <Link href={`/work/${story.slug}`} className="cell title-cell flex flex-col justify-between pr-2">
            <span className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <span className="caps block text-ink">{story.publication}</span>
              <span className="block text-muted">{story.title === story.publication ? story.category : story.title}</span>
              <span className="mt-2 block">
                {[{ role: story.role, name: "Manvi Bhatnagar" }, ...story.credits].map((credit) => (
                  <span key={`${credit.role}-${credit.name}`} className="block">
                    <span className="text-muted">{credit.role}</span> {credit.name}
                  </span>
                ))}
              </span>
            </span>
            <span className="block shrink-0 pt-2 pb-[18%] text-muted">{story.frames.length + story.films.length} images</span>
          </Link>
          {story.frames.slice(0, rhythm[storyPosition % rhythm.length]).map((frame, position) => (
            <ViewTransition key={frame.id} name={frame.id} share="frame-morph" default="none">
              <GalleryFrame slug={story.slug} frame={frame} priority={storyPosition < 2 && position < 7} />
            </ViewTransition>
          ))}
        </div>
      ))}
    </div>
  );
}
