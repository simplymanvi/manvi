import { FilterList } from "@/app/components/filter-list";
import { Gallery } from "@/app/components/gallery";
import { selects, stories } from "@/lib/stories";

const ordered = [...selects, ...stories.filter((story) => !selects.includes(story))];

export default function GalleryPage() {
  return (
    <>
      <main className="px-safe pt-(--bar) pb-[calc(var(--edge)*4)]">
        <h1 className="sr-only">Manvi Bhatnagar, stylist and creative consultant, Paris</h1>
        <FilterList className="flex flex-wrap gap-x-3 md:hidden" />
        <Gallery stories={ordered} />
      </main>
    </>
  );
}
