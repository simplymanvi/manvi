"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import type { Film } from "@/app/components/story-viewer";
import type { Frame } from "@/lib/stories";

type StoryFramesProps = {
  label: string;
  frames: Frame[];
  films: Film[];
};

export function StoryFrames({ label, frames, films }: StoryFramesProps) {
  const [view, setView] = useState<"list" | "grid">("list");

  function open(frame: Frame) {
    flushSync(() => setView("list"));
    document.getElementById(frame.id)?.scrollIntoView({ block: "start" });
  }

  return (
    <section aria-label={label} className="col-span-full md:hidden">
      <div className="flex justify-end pb-2">
        <button type="button" onClick={() => setView(view === "list" ? "grid" : "list")} className="link py-2">
          {view === "list" ? "Grid" : "List"}
        </button>
      </div>
      {view === "grid" ? (
        <ul className="grid grid-cols-3 items-start gap-(--gap)">
          {frames.map((frame) => (
            <li key={frame.id}>
              <button type="button" onClick={() => open(frame)} aria-label={`Open image ${frame.index + 1}`} className="block w-full">
                <img
                  src={frame.src}
                  srcSet={frame.srcSet}
                  sizes="33vw"
                  alt={frame.alt}
                  width={frame.width}
                  height={frame.height}
                  loading={frame.index < 12 ? "eager" : "lazy"}
                  decoding="async"
                  className="block h-auto w-full"
                  style={{ backgroundColor: frame.colour }}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-(--gap)">
          {frames.map((frame) => (
            <img
              key={frame.id}
              id={frame.id}
              src={frame.src}
              srcSet={frame.srcSet}
              sizes="100vw"
              alt={frame.alt}
              width={frame.width}
              height={frame.height}
              loading={frame.index < 2 ? "eager" : "lazy"}
              decoding="async"
              className="block h-auto w-full scroll-mt-[calc(var(--bar)+0.75rem)]"
              style={{ backgroundColor: frame.colour }}
            />
          ))}
          {films.map((film) => (
            <video key={film.id} className="block h-auto w-full bg-ink" poster={film.poster} controls playsInline preload="none">
              <source src={film.webm} type="video/webm" />
              <source src={film.mp4} type="video/mp4" />
            </video>
          ))}
        </div>
      )}
    </section>
  );
}
