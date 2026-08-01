"use client";

import NextTopLoader from "nextjs-toploader";

/** Route-change progress bar, tinted with the Sondar teal (--teal / #0d7377). */
export default function TopLoader() {
  return (
    <NextTopLoader
      color="#0d7377"
      height={2}
      initialPosition={0.08}
      crawlSpeed={200}
      crawl
      speed={200}
      easing="ease"
      showSpinner={false}
      shadow="0 0 10px #0d7377,0 0 5px #0d7377"
      zIndex={1600}
    />
  );
}
