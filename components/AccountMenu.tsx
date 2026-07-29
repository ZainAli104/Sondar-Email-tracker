"use client";

/*
 * Signed-in identity + sign-out, or a sign-in link when logged out.
 * Rendered inside the shared Nav; the user is resolved server-side and passed
 * down, so this never has to fetch a session in the browser.
 */

import Link from "next/link";
import { useState } from "react";
import { signOut } from "@/app/(auth)/actions";

export default function AccountMenu({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);

  if (!email) {
    return (
      <Link
        href="/login"
        className="cursor-pointer rounded-[9px] border border-hairline bg-surface px-3 py-[7px] text-[13.5px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal"
      >
        Sign in
      </Link>
    );
  }

  const initial = email.charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="grid size-[30px] cursor-pointer place-items-center rounded-full bg-teal text-[12.5px] font-bold text-white transition-opacity hover:opacity-90"
        title={email}
      >
        {initial}
      </button>

      {open && (
        <>
          {/* click-away layer */}
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div
            role="menu"
            className="absolute right-0 top-[38px] z-50 w-[220px] rounded-[12px] border border-hairline bg-surface p-1.5 shadow-[0_12px_28px_-12px_rgba(22,24,29,.28)]"
          >
            <div className="border-b border-hairline-soft px-2.5 pb-2 pt-1.5">
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                Signed in as
              </div>
              <div className="mt-0.5 truncate font-mono text-[12.5px] text-ink">
                {email}
              </div>
            </div>
            <form action={signOut}>
              <button
                type="submit"
                className="mt-1 w-full cursor-pointer rounded-[8px] px-2.5 py-2 text-left text-[13.5px] font-medium text-ink-muted transition-colors hover:bg-paper hover:text-ink"
              >
                Sign out
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
