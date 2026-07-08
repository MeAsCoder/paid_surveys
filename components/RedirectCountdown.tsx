"use client";

import { useEffect, useRef, useState } from "react";

type RedirectCountdownProps = {
  /** Where the user will be sent. */
  destinationUrl: string;
  /** How many seconds to count down from. */
  seconds?: number;
  /** Label shown while counting down, e.g. "Opening docs.example.com". */
  title?: string;
  /** Secondary line under the title. */
  subtitle?: string;
};

/**
 * A timed auto-redirect with a visible countdown ring.
 *
 * Accessibility / UX notes (see README for the full writeup):
 * - The redirect is always paired with a manual "Continue now" button and a
 *   "Cancel" button, so the user is never forced to wait or forced to leave.
 * - Countdown state is announced via aria-live so screen reader users know
 *   a redirect is pending, per WCAG 2.2.1 / 2.2.4 guidance on timing and
 *   interruptions.
 * - Cancelling clears both the interval and the timeout, so no redirect
 *   fires after the user opts out.
 */
export default function RedirectCountdown({
  destinationUrl,
  seconds = 5,
  title = "Redirecting…",
  subtitle,
}: RedirectCountdownProps) {
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  const [cancelled, setCancelled] = useState(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (cancelled) return;

    tickTimer.current = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);

    redirectTimer.current = setTimeout(() => {
      window.location.href = destinationUrl;
    }, seconds * 1000);

    return () => {
      if (tickTimer.current) clearInterval(tickTimer.current);
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelled]);

  function handleCancel() {
    setCancelled(true);
    if (tickTimer.current) clearInterval(tickTimer.current);
    if (redirectTimer.current) clearTimeout(redirectTimer.current);
  }

  function handleContinueNow() {
    if (tickTimer.current) clearInterval(tickTimer.current);
    if (redirectTimer.current) clearTimeout(redirectTimer.current);
    window.location.href = destinationUrl;
  }

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const progress = cancelled ? 0 : (seconds - secondsLeft) / seconds;
  const dashOffset = circumference * (1 - progress);

  if (cancelled) {
    return (
      <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-[var(--card-border)] bg-[var(--bg-elevated)] px-6 py-5 text-center">
        <p className="font-semibold text-[var(--text-primary)]">
          Redirect cancelled
        </p>
        <p className="text-sm text-[var(--text-muted)]">
          You can still continue manually whenever you&apos;re ready.
        </p>
        <a
          href={destinationUrl}
          className="font-display mt-1 rounded-xl border border-[var(--card-border)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent-bright)]"
        >
          Continue to destination →
        </a>
      </div>
    );
  }

  return (
    <div
      className="flex w-full flex-col gap-4 rounded-2xl border border-[var(--card-border)] bg-[var(--bg-elevated)] px-5 py-4"
      role="status"
    >
      <div className="flex items-center gap-3">
        <svg width="56" height="56" viewBox="0 0 56 56" className="shrink-0">
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="var(--card-border)"
            strokeWidth="4"
          />
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="url(#countdownGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 28 28)"
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
          <defs>
            <linearGradient id="countdownGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--accent-bright)" />
              <stop offset="100%" stopColor="var(--accent-deep)" />
            </linearGradient>
          </defs>
          <text
            x="28"
            y="33"
            textAnchor="middle"
            fontSize="18"
            fontWeight="700"
            fill="var(--text-primary)"
            className="font-display"
          >
            {secondsLeft}
          </text>
        </svg>
        <div className="text-sm leading-tight">
          <p className="font-semibold text-[var(--text-primary)]">{title}</p>
          {subtitle && (
            <p className="text-[var(--text-muted)]">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Screen-reader-only live announcement, separate from the visual ring
          so we don't spam updates every second (announced once at start,
          then again on cancel/continue). */}
      <span className="sr-only" aria-live="polite">
        Redirecting to destination in {seconds} seconds. You can cancel or
        continue immediately at any time.
      </span>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleContinueNow}
          className="font-display flex-1 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--accent-deep)]"
        >
          Continue now
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="font-display flex-1 rounded-xl border border-[var(--card-border)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
