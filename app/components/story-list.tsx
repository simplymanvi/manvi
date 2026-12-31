"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import type { Category, Frame } from "@/lib/stories";

export type Row = {
  slug: string;
  publication: string;
  title: string;
  category: Category;
  wide: Frame;
  tall: Frame;
};

export function StoryList({ rows }: { rows: Row[] }) {
  const [active, setActive] = useState<Row | null>(null);
  const [layers, setLayers] = useState<Row[]>([]);

  function show(row: Row | null) {
    if (row) setLayers((current) => nextLayers(current, row, active !== null));
    setActive(row);
  }
  const listRef = useRef<HTMLUListElement>(null);

  useMountEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const centred = entries.find((entry) => entry.isIntersecting);
        if (!centred) return;
        const slug = (centred.target as HTMLElement).dataset.slug;
        show(rows.find((row) => row.slug === slug) ?? null);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    list.querySelectorAll("li").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  });

  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-paper">
        <div className="index-backdrop-layers absolute inset-0" data-visible={active ? "" : undefined}>
          {layers.map((layer, position) => (
            <picture key={layer.slug}>
              <source media="(orientation: portrait)" srcSet={layer.tall.srcSet} sizes="100vw" />
              <img
                src={layer.wide.src}
                srcSet={layer.wide.srcSet}
                sizes="100vw"
                alt=""
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-[50%_25%] ${position > 0 ? "index-backdrop-incoming" : ""}`}
                style={{ backgroundColor: layer.wide.colour }}
              />
            </picture>
          ))}
        </div>
      </div>
      <ul
        ref={listRef}
        onPointerLeave={(event) => event.pointerType === "mouse" && show(null)}
        data-active={active ? "" : undefined}
        className="index-names relative columns-2 gap-x-(--gap) text-white mix-blend-difference md:columns-4 lg:columns-8"
      >
        {rows.map((row) => (
          <li key={row.slug} data-slug={row.slug} data-category={row.category} className="break-inside-avoid">
            <Link
              href={`/work/${row.slug}`}
              onPointerEnter={(event) => event.pointerType === "mouse" && show(row)}
              onFocus={() => show(row)}
              data-shown={active?.slug === row.slug ? "" : undefined}
              className="block w-fit pb-2.5"
            >
              <span className="caps block">{row.publication}</span>
              <span className="block opacity-60">{row.title === row.publication ? row.category : row.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function nextLayers(current: Row[], row: Row, alreadyShowing: boolean) {
  const top = current.at(-1);
  if (!alreadyShowing || !top) return [row];
  if (top.slug === row.slug) return current;
  return [top, row];
}
