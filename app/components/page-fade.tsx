"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMountEffect } from "@/hooks/useMountEffect";

const LEAVE_DURATION = 150;
const STUCK_LIMIT = 2000;

function samePage(url: URL) {
  return url.pathname.replace(/\/$/, "") === window.location.pathname.replace(/\/$/, "");
}

function internalLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download")) return null;
  const url = new URL(link.href);
  if (url.origin !== window.location.origin || samePage(url)) return null;
  return url;
}

function settle() {
  document.documentElement.removeAttribute("data-leaving");
}

export function PageFade() {
  const router = useRouter();
  const pathname = usePathname();

  useMountEffect(() => {
    let timer = 0;
    function onClick(event: MouseEvent) {
      const url = internalLink(event);
      if (!url) return;
      event.preventDefault();
      document.documentElement.setAttribute("data-leaving", "");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        router.push(url.pathname + url.search + url.hash);
        timer = window.setTimeout(settle, STUCK_LIMIT);
      }, reduced ? 0 : LEAVE_DURATION);
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", onClick, { capture: true });
    };
  });

  return <span key={pathname} ref={settle} hidden />;
}
