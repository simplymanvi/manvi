import manifest from "@/content/stories.json";
import media from "@/content/media.json";

export type Category = "Cover" | "Editorial" | "Commercial" | "Personal";

export type Credit = { role: string; name: string };

export type Frame = {
  id: string;
  index: number;
  width: number;
  height: number;
  ratio: number;
  colour: string;
  src: string;
  srcSet: string;
  alt: string;
};

export type Story = {
  slug: string;
  publication: string;
  title: string;
  category: Category;
  year?: number;
  role: string;
  credits: Credit[];
  films: string[];
  frames: Frame[];
  backdrop: { wide: Frame; tall: Frame };
};

type MediaFrame = {
  name: string;
  width: number;
  height: number;
  colour: string;
  variants: number[][];
};

const mediaBySlug = media as Record<string, MediaFrame[]>;

function buildFrames(slug: string, label: string): Frame[] {
  const frames = mediaBySlug[slug] ?? [];
  return frames.map((frame, index) => {
    const files = frame.variants.map(([target, actual]) => ({
      url: `/media/${slug}/${frame.name}-${target}.webp`,
      actual,
    }));
    return {
      id: `${slug}-${frame.name}`,
      index,
      width: frame.width,
      height: frame.height,
      ratio: frame.width / frame.height,
      colour: frame.colour,
      src: files[Math.min(1, files.length - 1)].url,
      srcSet: files.map((file) => `${file.url} ${file.actual}w`).join(", "),
      alt: `${label}, frame ${index + 1} of ${frames.length}`,
    };
  });
}

function buildStory(entry: (typeof manifest.stories)[number]): Story {
  const frames = buildFrames(entry.slug, storyLabel(entry.publication, entry.title));
  return {
    slug: entry.slug,
    publication: entry.publication,
    title: entry.title,
    category: entry.category as Category,
    year: "year" in entry ? (entry.year as number) : undefined,
    role: entry.role,
    credits: entry.credits,
    films: "films" in entry ? (entry.films as string[]) : [],
    frames,
    backdrop: { wide: frames[entry.backdrop.wide] ?? frames[0], tall: frames[entry.backdrop.tall] ?? frames[0] },
  };
}

export const stories: Story[] = manifest.stories.map(buildStory);

export const selects: Story[] = manifest.selects
  .map((slug) => stories.find((story) => story.slug === slug))
  .filter((story): story is Story => Boolean(story));

export const categories: { label: string; value: Category | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Covers", value: "Cover" },
  { label: "Editorial", value: "Editorial" },
  { label: "Commercial", value: "Commercial" },
  { label: "Personal", value: "Personal" },
];

export function storyLabel(publication: string, title: string) {
  return publication === title ? publication : `${publication}, ${title}`;
}

export function getStory(slug: string) {
  return stories.find((story) => story.slug === slug);
}

export function neighbours(slug: string) {
  const position = stories.findIndex((story) => story.slug === slug);
  return {
    previous: stories[(position - 1 + stories.length) % stories.length],
    next: stories[(position + 1) % stories.length],
  };
}

export function filmSources(story: Story, film: string) {
  const base = `/media/${story.slug}/${film}`;
  return { webm: `${base}.webm`, mp4: `${base}.mp4`, poster: `${base}-poster.webp` };
}

export const contact = {
  email: "studio@manvibhatnagar.com",
  instagram: "https://www.instagram.com/manvibhatnagar_/",
  instagramHandle: "@manvibhatnagar_",
  modelsCom: "https://models.com/people/manvi-bhatnagar",
};

export const siteUrl = "https://manvibhatnagar.com";
