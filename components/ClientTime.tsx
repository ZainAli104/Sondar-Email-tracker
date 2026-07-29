"use client";

/**
 * Renders an ISO timestamp in the visitor's own timezone, 12-hour clock.
 * Server-rendered `toLocaleString` calls bake in the server's locale/timezone;
 * this defers formatting to the browser so times match wherever the user is.
 */

const TIME_OPTS: Intl.DateTimeFormatOptions = {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
};

const DATETIME_OPTS: Intl.DateTimeFormatOptions = {
  ...TIME_OPTS,
  month: "short",
  day: "numeric",
};

export function ClientTime({
  iso,
  withDate = false,
  className,
}: {
  iso: string;
  withDate?: boolean;
  className?: string;
}) {
  const d = new Date(iso);
  const label = d.toLocaleString([], withDate ? DATETIME_OPTS : TIME_OPTS);
  return (
    <span className={className} suppressHydrationWarning>
      {label}
    </span>
  );
}
