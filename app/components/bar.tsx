"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@/app/components/wordmark";
import { useMountEffect } from "@/hooks/useMountEffect";
import { applyFilter, currentFilter, filters, type Filter } from "@/lib/filter";

const pages = [
  { href: "/", label: "Images", matches: (path: string) => path === "/" },
  { href: "/work", label: "Index", matches: (path: string) => path.startsWith("/work") },
  { href: "/info", label: "Info", matches: (path: string) => path.startsWith("/info") },
];

export function Bar() {
  const pathname = usePathname();
  const [filter, setFilter] = useState<Filter>("All");
  const showsFilters = pathname === "/" || pathname === "/work" || pathname === "/work/";

  useMountEffect(() => setFilter(currentFilter()));

  function choose(value: Filter) {
    applyFilter(value);
    setFilter(value);
  }

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 top-0 z-40 px-safe pt-[env(safe-area-inset-top)] text-white mix-blend-difference"
    >
      <div className="grid-8 h-(--bar) items-center">
        <Link href="/" aria-label="Manvi Bhatnagar, images" className="col-span-1 block w-fit py-3 lg:col-span-2">
          <Wordmark script="latin" className="h-[0.8rem] w-auto md:h-[0.85rem]" />
        </Link>
        <ul className="hidden gap-x-3 md:col-span-3 md:col-start-2 md:flex lg:col-span-4 lg:col-start-3">
          {showsFilters &&
            filters.map((entry) => (
              <li key={entry.value}>
                <button
                  type="button"
                  onClick={() => choose(entry.value)}
                  aria-pressed={entry.value === filter}
                  className="link py-3 text-left"
                >
                  {entry.label}
                </button>
              </li>
            ))}
        </ul>
        <ul className="col-span-2 col-start-2 flex justify-end gap-x-3 md:col-span-1 md:col-start-5 lg:col-span-2 lg:col-start-7">
          {pages.map((page) => (
            <li key={page.href}>
              <Link href={page.href} className="link py-3" aria-current={page.matches(pathname) ? "page" : undefined}>
                {page.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
