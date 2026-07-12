const FEATURES = [
  {
    icon: "◉",
    iconBg: "#EAF6EE",
    iconColor: "#16A34A",
    title: "Open tracking, honestly graded",
    body: (
      <>
        Pixel-based opens tagged{" "}
        <strong className="text-open-text">High</strong> or{" "}
        <strong className="text-possible-text">Possible</strong> — we tell you
        when a proxy prefetch is masking the truth.
      </>
    ),
  },
  {
    icon: "→",
    iconBg: "#EAEDFA",
    iconColor: "#3B5BDB",
    title: "Click tracking, the sure thing",
    body: "A click is a human decision. Sondar records every link hit with redirect status, so you always have one signal that can't be faked by a mail client.",
  },
  {
    icon: "⇄",
    iconBg: "#EAF3F3",
    iconColor: "#0D7377",
    title: "Webhook-first notifications",
    body: "Opens and clicks POST straight to Slack, Discord, n8n or any endpoint — no polling, no inbox babysitting.",
  },
  {
    icon: "⚑",
    iconBg: "#F4F3EE",
    iconColor: "#16181D",
    title: "Per-recipient in group sends",
    body: "Sent to five people? See exactly which of them opened, which clicked, and when — each recipient tracked independently.",
  },
  {
    icon: "⊘",
    iconBg: "#FBF1E3",
    iconColor: "#D97706",
    title: "Self-open & false-open filtering",
    body: "Apple Mail Privacy Protection and Gmail image proxies are detected and filtered, so your own opens never pollute the data.",
  },
  {
    icon: "⌘",
    iconBg: "#EAF3F3",
    iconColor: "#0D7377",
    title: "Gmail via a Chrome extension",
    body: "Install the extension, bring your own Google OAuth credentials, and Sondar tracks straight from your Gmail compose window.",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-[1240px] px-7 py-13">
      <div className="reveal grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-[16px] border border-hairline-soft bg-surface p-6"
          >
            <div
              className="mb-4 grid size-10 place-items-center rounded-[11px] text-[18px]"
              style={{ background: f.iconBg, color: f.iconColor }}
            >
              {f.icon}
            </div>
            <h3 className="mb-2 text-[17px] font-bold tracking-[-0.01em]">
              {f.title}
            </h3>
            <p className="text-[14px] leading-[1.55] text-ink-muted">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
