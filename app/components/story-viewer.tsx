"use client";

import { startTransition, useRef, useState, ViewTransition, type PointerEvent } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { takeFrame } from "@/lib/pending-frame";
import type { Frame } from "@/lib/stories";

export type Film = { id: string; webm: string; mp4: string; poster: string };

type Item = { kind: "frame"; frame: Frame } | { kind: "film"; film: Film };

type StoryViewerProps = {
  slug: string;
  label: string;
  frames: Frame[];
  films: Film[];
};

const FRAME_SIZES = "(min-width: 64rem) 72vw, 100vw";
const LOAD_WAIT = 300;
const GRID_SIZES = "(min-width: 64rem) 12vw, 18vw";

const decoded = new Map<string, Promise<void>>();

function decodeFrame(frame: Frame) {
  const known = decoded.get(frame.id);
  if (known) return known;
  const image = new Image();
  image.sizes = FRAME_SIZES;
  image.srcset = frame.srcSet;
  image.src = frame.src;
  const ready = image.decode().catch(() => undefined);
  decoded.set(frame.id, ready);
  return ready;
}

function pause(duration: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, duration));
}

function FrameView({ frame }: { frame: Frame }) {
  return (
    <img
      src={frame.src}
      srcSet={frame.srcSet}
      sizes={FRAME_SIZES}
      alt={frame.alt}
      width={frame.width}
      height={frame.height}
      fetchPriority="high"
      className="block h-auto max-h-full w-auto max-w-full"
      style={{ backgroundColor: frame.colour }}
    />
  );
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function StoryViewer({ slug, label, frames, films }: StoryViewerProps) {
  const items: Item[] = [
    ...frames.map((frame) => ({ kind: "frame" as const, frame })),
    ...films.map((film) => ({ kind: "film" as const, film })),
  ];
  const [current, setCurrent] = useState(() => takeFrame(slug) ?? 0);
  const [view, setView] = useState<"single" | "grid">("single");
  const [live, setLive] = useState(false);
  const currentRef = useRef(current);
  const viewRef = useRef(view);
  const swipeStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const item = items[current];

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    swiped.current = false;
    swipeStart.current = event.pointerType === "mouse" ? null : event.clientX;
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) < 40) return;
    swiped.current = true;
    show(currentRef.current + (distance < 0 ? 1 : -1));
  }

  function step(offset: number) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    show(currentRef.current + offset);
  }

  function decodeAround(index: number) {
    for (const offset of [1, -1, 2]) {
      const neighbour = items[(index + offset + items.length) % items.length];
      if (neighbour.kind === "frame") decodeFrame(neighbour.frame);
    }
  }

  function show(next: number) {
    const target = (next + items.length) % items.length;
    currentRef.current = target;
    window.history.replaceState(null, "", `#${target + 1}`);
    const item = items[target];
    const ready = item.kind === "frame" ? Promise.race([decodeFrame(item.frame), pause(LOAD_WAIT)]) : Promise.resolve();
    ready.then(() => {
      if (currentRef.current !== target) return;
      startTransition(() => setCurrent(target));
      decodeAround(target);
    });
  }

  function changeView(next: "single" | "grid") {
    viewRef.current = next;
    startTransition(() => setView(next));
  }

  function open(index: number) {
    currentRef.current = index;
    window.history.replaceState(null, "", `#${index + 1}`);
    viewRef.current = "single";
    startTransition(() => {
      setCurrent(index);
      setView("single");
    });
    decodeAround(index);
  }

  useMountEffect(() => {
    const fromHash = Number(window.location.hash.slice(1));
    if (Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= items.length) {
      currentRef.current = fromHash - 1;
      setCurrent(fromHash - 1);
    }
    decodeAround(currentRef.current);
    setLive(true);
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && event.target.closest("video")) return;
      if (event.key === "Escape" && viewRef.current === "grid") changeView("single");
      if (viewRef.current === "grid") return;
      if (event.key === "ArrowRight") show(currentRef.current + 1);
      if (event.key === "ArrowLeft") show(currentRef.current - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (view === "grid") {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent="">
          <ul className="story-grid grid grid-cols-4 items-start gap-(--gap) lg:grid-cols-6">
            {items.map((entry, index) => (
              <li
                key={entry.kind === "frame" ? entry.frame.id : entry.film.id}
                ref={index === current ? (node) => node?.scrollIntoView({ block: "nearest" }) : undefined}
              >
                <button
                  type="button"
                  onClick={() => open(index)}
                  aria-label={`Open image ${index + 1}`}
                  aria-current={index === current ? "true" : undefined}
                  className="block w-full"
                >
                  {entry.kind === "frame" ? (
                    <ViewTransition name={entry.frame.id} share="frame-morph" default="none">
                      <img
                        src={entry.frame.src}
                        srcSet={entry.frame.srcSet}
                        sizes={GRID_SIZES}
                        alt={entry.frame.alt}
                        width={entry.frame.width}
                        height={entry.frame.height}
                        loading={index < 12 ? "eager" : "lazy"}
                        decoding="async"
                        className="block h-auto w-full"
                        style={{ backgroundColor: entry.frame.colour }}
                      />
                    </ViewTransition>
                  ) : (
                    <img src={entry.film.poster} alt={`${label}, film`} loading="lazy" decoding="async" className="block h-auto w-full bg-ink" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3 flex items-center justify-between gap-5">
          <p className="py-2 tabular-nums">{pad(items.length)} images</p>
          <button type="button" onClick={() => changeView("single")} className="link py-2">
            Single
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className="relative flex min-h-0 flex-1 touch-pan-y items-start"
        onPointerDown={startSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        {item.kind === "frame" ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute inset-y-0 left-0 z-10 w-1/2 cursor-w-resize"
              aria-label="Previous image"
            />
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute inset-y-0 right-0 z-10 w-1/2 cursor-e-resize"
              aria-label="Next image"
            />
            {live ? (
              <ViewTransition
                key={item.frame.id}
                name={item.frame.id}
                share="frame-morph"
                enter="frame-swap"
                exit="frame-swap"
                default="none"
              >
                <FrameView frame={item.frame} />
              </ViewTransition>
            ) : (
              <FrameView frame={item.frame} />
            )}
          </>
        ) : (
          <video
            key={item.film.id}
            className="block h-auto max-h-full w-auto max-w-full bg-ink"
            poster={item.film.poster}
            controls
            playsInline
            preload="metadata"
            aria-label={`${label}, film`}
          >
            <source src={item.film.webm} type="video/webm" />
            <source src={item.film.mp4} type="video/mp4" />
          </video>
        )}
      </div>
      <div className="mt-3 flex items-center gap-5">
        <button type="button" onClick={() => show(current - 1)} className="py-2" aria-label="Previous image">
          ←
        </button>
        <p className="tabular-nums" aria-live="polite">
          {pad(current + 1)} / {pad(items.length)}
        </p>
        <button type="button" onClick={() => show(current + 1)} className="py-2" aria-label="Next image">
          →
        </button>
        <button type="button" onClick={() => changeView("grid")} className="link ml-auto py-2">
          Grid
        </button>
      </div>
    </div>
  );
}
