"use client";

import { useSyncExternalStore } from "react";
import { applyFilter, currentFilter, filters, serverFilter, subscribeFilter } from "@/lib/filter";

export function FilterList({ className }: { className: string }) {
  const filter = useSyncExternalStore(subscribeFilter, currentFilter, serverFilter);

  return (
    <ul className={className} aria-label="Filter stories">
      {filters.map((entry) => (
        <li key={entry.value}>
          <button type="button" onClick={() => applyFilter(entry.value)} aria-pressed={entry.value === filter} className="link py-3 text-left">
            {entry.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
