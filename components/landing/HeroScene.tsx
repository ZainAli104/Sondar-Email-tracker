"use client";

import { useEffect, useRef, useState } from "react";

interface HeroStatus {
  last: string;
  confLabel: string;
  confColor: string;
}

const INITIAL: HeroStatus = {
  last: "Sent · proposal-v3.pdf",
  confLabel: "High · pixel + click",
  confColor: "#16A34A",
};

/**
 * The hero's "live signal" scene — a 2D canvas animation ported from the
 * Sondar.dc.html source. Packets travel from a sender node to recipient
 * nodes and echo back as open/click pings. Pauses under
 * prefers-reduced-motion and reports the latest event up to the parent.
 */
export default function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<HeroStatus>(INITIAL);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = performance.now();
    let lastSpawn = 0;
    let raf = 0;

    interface Packet {
      ri: number;
      born: number;
      dur: number;
    }
    interface Ping {
      x: number;
      y: number;
      born: number;
      conf: "high" | "possible";
      fired: boolean;
    }
    let packets: Packet[] = [];
    let pings: Ping[] = [];
    let pendingLabel: { label: string; conf: "high" | "possible" } | null = null;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const now = performance.now();
      const t = (now - start) / 1000;

      const sx = w * 0.16;
      const sy = h * 0.5;
      const recips = [
        { x: w * 0.84, y: h * 0.24, conf: "high" as const },
        { x: w * 0.86, y: h * 0.52, conf: "high" as const },
        { x: w * 0.83, y: h * 0.8, conf: "possible" as const },
      ];

      // connection lines
      recips.forEach((r) => {
        const mx = (sx + r.x) / 2;
        const cpy = (sy + r.y) / 2 - 26;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(mx, cpy, r.x, r.y);
        ctx.strokeStyle = "rgba(13,115,119,0.14)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // spawn packets
      if (!reduced && now - lastSpawn > 1500) {
        lastSpawn = now;
        const ri = Math.floor(Math.random() * recips.length);
        packets.push({ ri, born: now, dur: 1400 + Math.random() * 300 });
      }

      // packets
      packets = packets.filter((p) => {
        const r = recips[p.ri];
        const prog = (now - p.born) / p.dur;
        if (prog >= 1) {
          const openDelay = r.conf === "possible" ? 900 : 500;
          pings.push({ x: r.x, y: r.y, born: now + openDelay, conf: r.conf, fired: false });
          const label =
            r.conf === "possible" ? "Possibly opened · proxy" : "Opened · Gmail";
          pendingLabel = { label, conf: r.conf };
          return false;
        }
        const mx = (sx + r.x) / 2;
        const cpy = (sy + r.y) / 2 - 26;
        const e = prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2;
        const px = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * r.x;
        const py = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cpy + e * e * r.y;
        for (let i = 1; i <= 6; i++) {
          const te = Math.max(0, e - i * 0.05);
          const tx = (1 - te) * (1 - te) * sx + 2 * (1 - te) * te * mx + te * te * r.x;
          const ty = (1 - te) * (1 - te) * sy + 2 * (1 - te) * te * cpy + te * te * r.y;
          ctx.beginPath();
          ctx.arc(tx, ty, 3.2, 0, 7);
          ctx.fillStyle = `rgba(13,115,119,${0.1 * (1 - i / 6)})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, 7);
        ctx.fillStyle = "#0D7377";
        ctx.shadowColor = "rgba(13,115,119,.6)";
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
        return true;
      });

      // pings (opens radiating back)
      pings = pings.filter((p) => {
        if (now < p.born) return true;
        const age = (now - p.born) / 1200;
        if (age >= 1) return false;
        if (!p.fired) {
          p.fired = true;
          if (pendingLabel) {
            const lp = pendingLabel;
            setStatus({
              last: lp.label,
              confLabel:
                lp.conf === "possible" ? "Possible · proxy detected" : "High · pixel confirmed",
              confColor: lp.conf === "possible" ? "#D97706" : "#16A34A",
            });
            pendingLabel = null;
          }
        }
        const col = p.conf === "possible" ? "217,119,6" : "22,163,74";
        const rad = 6 + age * 30;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, 7);
        ctx.strokeStyle = `rgba(${col},${0.55 * (1 - age)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        const rad2 = 6 + age * 18;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad2, 0, 7);
        ctx.strokeStyle = `rgba(${col},${0.3 * (1 - age)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        return true;
      });

      // recipient nodes
      recips.forEach((r) => {
        const col = r.conf === "possible" ? "#D97706" : "#16A34A";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 15, 0, 7);
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = "#E7E5E0";
        ctx.lineWidth = 1.4;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r.x, r.y, 5, 0, 7);
        ctx.fillStyle = col;
        ctx.fill();
      });

      // sender node
      const pulse = 15 + Math.sin(t * 2) * 2;
      ctx.beginPath();
      ctx.arc(sx, sy, pulse + 6, 0, 7);
      ctx.fillStyle = "rgba(13,115,119,0.08)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, 7);
      ctx.fillStyle = "#0D7377";
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✉", sx, sy + 1);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[20px] border border-hairline bg-gradient-to-b from-surface to-surface-2 shadow-[0_1px_2px_rgba(22,24,29,.05),0_30px_60px_-30px_rgba(22,24,29,.22)]">
      <div className="flex items-center gap-2 border-b border-hairline-soft px-4 py-3">
        <span className="size-[9px] rounded-full bg-teal" />
        <span className="font-mono text-[11.5px] font-medium text-ink-muted">
          live signal · sondar.local
        </span>
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px] text-open">
          <span className="size-1.5 animate-[sdrBlink_1.6s_infinite] rounded-full bg-open" />
          tracking
        </span>
      </div>
      <canvas ref={canvasRef} className="block h-[366px] w-full" />
      <div className="flex border-t border-hairline-soft">
        <div className="flex-1 border-r border-hairline-soft px-4 py-3">
          <div className="mb-[3px] text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
            Last event
          </div>
          <div className="font-mono text-[13px] font-semibold text-ink">
            {status.last}
          </div>
        </div>
        <div className="flex-1 px-4 py-3">
          <div className="mb-[3px] text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
            Confidence
          </div>
          <div className="flex items-center gap-[7px]">
            <span
              className="size-2 rounded-full"
              style={{ background: status.confColor }}
            />
            <span className="text-[13.5px] font-semibold text-ink">
              {status.confLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
