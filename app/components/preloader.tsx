"use client";

import { useRef, useState, type TransitionEvent } from "react";
import { Wordmark } from "@/app/components/wordmark";
import { useMountEffect } from "@/hooks/useMountEffect";
import { PRELOADED_KEY } from "@/lib/preloader";

const MIN_DURATION = 1000;
const MAX_WAIT = 4000;
const EASING = 0.16;

type Stage = "loading" | "leaving" | "gone";

function imagesInView() {
  return Array.from(document.images).filter((image) => image.getBoundingClientRect().top < window.innerHeight);
}

function remember() {
  try {
    sessionStorage.setItem(PRELOADED_KEY, "1");
  } catch {}
}

export function Preloader() {
  const [stage, setStage] = useState<Stage>("loading");
  const countRef = useRef<HTMLSpanElement>(null);

  useMountEffect(() => {
    if (document.documentElement.hasAttribute("data-preloaded")) {
      setStage("gone");
      return;
    }
    const images = imagesInView();
    let settled = images.filter((image) => image.complete).length;
    const settle = () => settled++;
    images
      .filter((image) => !image.complete)
      .forEach((image) => {
        image.addEventListener("load", settle, { once: true });
        image.addEventListener("error", settle, { once: true });
      });
    let fontsReady = false;
    document.fonts.ready.then(() => (fontsReady = true));

    const start = performance.now();
    let shown = 0;
    let frame = 0;

    function tick(now: number) {
      const elapsed = now - start;
      const loaded = images.length ? settled / images.length : 1;
      const ready = fontsReady ? loaded : Math.min(loaded, 0.9);
      const target = elapsed >= MAX_WAIT ? 1 : Math.min(ready, elapsed / MIN_DURATION);
      shown += (target - shown) * EASING;
      if (target === 1 && shown > 0.985) shown = 1;
      if (countRef.current) countRef.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (shown < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      remember();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setStage(reduced ? "gone" : "leaving");
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });

  function finish(event: TransitionEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && event.propertyName === "clip-path") setStage("gone");
  }

  if (stage === "gone") return null;

  return (
    <div
      aria-hidden="true"
      data-lenis-prevent=""
      data-leaving={stage === "leaving" ? "" : undefined}
      onTransitionEnd={finish}
      className="preloader fixed inset-0 z-50 flex flex-col bg-paper px-safe text-ink"
    >
      <div className="flex flex-1 items-center justify-center">
        <Wordmark className="preloader-mark h-auto w-[min(13rem,46vw)]" />
      </div>
      <p className="flex justify-end pb-[max(var(--edge),env(safe-area-inset-bottom))] tabular-nums">
        <span ref={countRef}>000</span>
      </p>
    </div>
  );
}
