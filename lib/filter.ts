import type { Category } from "@/lib/stories";

export type Filter = Category | "All";

export const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "All" },
  { label: "Covers", value: "Cover" },
  { label: "Editorial", value: "Editorial" },
  { label: "Commercial", value: "Commercial" },
  { label: "Personal", value: "Personal" },
];

const listeners = new Set<() => void>();

export function applyFilter(value: Filter) {
  document.documentElement.dataset.filter = value;
  listeners.forEach((listener) => listener());
}

export function currentFilter(): Filter {
  return (document.documentElement.dataset.filter as Filter | undefined) ?? "All";
}

export function serverFilter(): Filter {
  return "All";
}

export function subscribeFilter(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
