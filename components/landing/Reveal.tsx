"use client";

import { useReveal } from "@/lib/hooks";

/** Wrapper that reveals its `.reveal` descendants on scroll. */
export default function Reveal({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={className} id={id}>
      {children}
    </div>
  );
}
