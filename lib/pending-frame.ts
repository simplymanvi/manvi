let pending: { slug: string; index: number } | null = null;

export function holdFrame(slug: string, index: number) {
  pending = { slug, index };
}

export function takeFrame(slug: string) {
  const held = pending;
  pending = null;
  return held && held.slug === slug ? held.index : null;
}
