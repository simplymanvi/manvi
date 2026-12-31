"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FilterList } from "@/app/components/filter-list";
import { Wordmark } from "@/app/components/wordmark";

const pages = [
  { href: "/", label: "Images", matches: (path: string) => path === "/" },
  { href: "/work", label: "Index", matches: (path: string) => path.startsWith("/work") },
  { href: "/info", label: "Info", matches: (path: string) => path.startsWith("/info") },
];

export function Bar() {
  const pathname = usePathname();
  const showsFilters = pathname === "/" || pathname === "/work" || pathname === "/work/";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 top-0 z-40 px-safe pt-[env(safe-area-inset-top)] text-white mix-blend-difference"
    >
      <div className="grid-8 h-(--bar) items-center">
        <Link href="/" aria-label="Manvi Bhatnagar, images" className="col-span-1 block w-fit py-3 lg:col-span-2">
          <Wordmark script="latin" className="h-[0.8rem] w-auto md:h-[0.85rem]" />
        </Link>
        {showsFilters ? (
          <FilterList className="hidden gap-x-3 md:col-span-3 md:col-start-2 md:flex lg:col-span-4 lg:col-start-3" />
        ) : (
          <span className="hidden md:col-span-3 md:col-start-2 md:block lg:col-span-4 lg:col-start-3" />
        )}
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
