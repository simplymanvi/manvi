"use client";

import { usePathname } from "next/navigation";

const storyPath = /^\/work\/[^/]+\/?$/;

export function Footer({ year }: { year: number }) {
  const onStory = storyPath.test(usePathname());

  return (
    <footer className={`mt-auto px-safe pt-8 pb-(--edge) text-white mix-blend-difference ${onStory ? "md:hidden" : ""}`}>
      <p>© {year} Manvi Bhatnagar</p>
    </footer>
  );
}
