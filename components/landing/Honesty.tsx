export default function Honesty() {
  return (
    <section className="mx-auto max-w-[1240px] px-7 py-20">
      <div className="reveal grid grid-cols-1 items-center gap-14 md:grid-cols-2">
        <div>
          <div className="mb-3.5 font-mono text-[12.5px] font-semibold tracking-[0.04em] text-teal">
            03 — THE HONEST PART
          </div>
          <h2 className="mb-[18px] text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] max-md:text-[30px]">
            Every other tracker
            <br />
            lies to you about opens.
          </h2>
          <p className="mb-5 text-[17px] leading-[1.6] text-ink-muted">
            Apple Mail Privacy Protection pre-loads your tracking pixel whether
            or not the email was read. Closed trackers count that as an open and
            inflate your numbers. Sondar refuses to.
          </p>
          <p className="text-[17px] leading-[1.6] text-ink-muted">
            We grade every open by{" "}
            <strong className="text-ink">confidence</strong>, tell you{" "}
            <strong className="text-ink">why</strong>, and let you audit the
            logic — because it&apos;s{" "}
            <a
              href="#opensource"
              className="font-semibold [border-bottom:1px_solid_#0D737766]"
            >
              open source
            </a>
            .
          </p>
        </div>

        <div className="flex flex-col gap-3.5">
          <ConfidenceCard
            dot="#16A34A"
            title="High confidence"
            badge={{ label: "confirmed", bg: "#EAF6EE", color: "#15803d" }}
            body="Pixel loaded from a real client IP, or a link was clicked. This is a person, reading your email."
          />
          <ConfidenceCard
            dot="#D97706"
            title="Possibly opened"
            badge={{ label: "proxy detected", bg: "#FBF1E3", color: "#b45309" }}
            body="A privacy proxy prefetched the pixel. Could be a read, could be a machine. We won't pretend to know."
          />
          <ConfidenceCard
            dot="#c9c7c0"
            title="No signal yet"
            titleMuted
            body="Delivered, but nothing back. An honest blank beats a fabricated open."
            dim
          />
        </div>
      </div>
    </section>
  );
}

function ConfidenceCard({
  dot,
  title,
  titleMuted = false,
  badge,
  body,
  dim = false,
}: {
  dot: string;
  title: string;
  titleMuted?: boolean;
  badge?: { label: string; bg: string; color: string };
  body: string;
  dim?: boolean;
}) {
  return (
    <div
      className="flex items-start gap-4 rounded-[16px] border border-hairline-soft bg-surface p-5"
      style={dim ? { opacity: 0.85 } : undefined}
    >
      <span
        className="mt-[3px] size-3.5 shrink-0 rounded-full"
        style={{
          background: dot,
          boxShadow: dim ? undefined : `0 0 0 4px ${dot}22`,
        }}
      />
      <div>
        <div className="mb-[5px] flex items-center gap-[9px]">
          <span
            className={`text-[16px] font-bold ${titleMuted ? "text-ink-muted" : ""}`}
          >
            {title}
          </span>
          {badge && (
            <span
              className="rounded-[12px] px-2 py-0.5 font-mono text-[11px] font-semibold"
              style={{ background: badge.bg, color: badge.color }}
            >
              {badge.label}
            </span>
          )}
        </div>
        <p className="text-[13.5px] leading-[1.5] text-ink-muted">{body}</p>
      </div>
    </div>
  );
}
