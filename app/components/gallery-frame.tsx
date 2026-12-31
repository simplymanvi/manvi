"use client";

import Link from "next/link";
import { holdFrame } from "@/lib/pending-frame";
import type { Frame } from "@/lib/stories";

type GalleryFrameProps = {
  slug: string;
  frame: Frame;
  priority?: boolean;
};

export function GalleryFrame({ slug, frame, priority }: GalleryFrameProps) {
  const portrait = frame.ratio < 1;
  return (
    <Link href={`/work/${slug}`} onClick={() => holdFrame(slug, frame.index)} className="cell block" tabIndex={-1}>
      <img
        src={frame.src}
        srcSet={frame.srcSet}
        sizes="(min-width: 64rem) 13vw, (min-width: 48rem) 20vw, 33vw"
        alt={frame.alt}
        width={frame.width}
        height={frame.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={portrait ? "h-full w-full object-cover" : "h-auto w-full"}
        style={{ backgroundColor: frame.colour, aspectRatio: portrait ? undefined : frame.ratio }}
      />
    </Link>
  );
}
