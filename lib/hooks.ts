"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Drives the live-feed rotation exactly like the HTML source: a tick counter
 * increments on an interval and the feed rotates its seed list by that tick.
 * Respects prefers-reduced-motion by holding the tick at 0 (static snapshot).
 */
export function useLiveTick(intervalMs = 2600) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = setInterval(() => setTick((n) => n + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return tick;
}

/** Adds `.is-seen` to `.reveal` descendants when they enter the viewport. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = root.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-seen");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);
  return ref;
}
