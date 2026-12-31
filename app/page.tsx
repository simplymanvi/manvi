import { ViewTransition } from "react";
import { Gallery } from "@/app/components/gallery";
import { selects, stories } from "@/lib/stories";

const ordered = [...selects, ...stories.filter((story) => !selects.includes(story))];

export default function GalleryPage() {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      <main className="px-safe pt-(--bar) pb-[calc(var(--edge)*4)]">
        <h1 className="sr-only">Manvi Bhatnagar, stylist and creative consultant, Paris</h1>
        <Gallery stories={ordered} />
      </main>
    </ViewTransition>
  );
}
