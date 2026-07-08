# Auto-Redirect Pattern — Demo

A minimal Next.js (App Router) project showing how to build a timed
auto-redirect page with an accessible countdown UI. This is a teaching
example, not a production landing page — swap in your real destination
URL and copy.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. After 5 seconds you'll be redirected to
`https://example.com` (see `app/page.tsx` — change `DESTINATION_URL`).

## How the mechanism works

`components/RedirectCountdown.tsx` is the reusable part:

- `useState` tracks `secondsLeft` for the visible ring/number.
- One `setInterval` ticks the number down every second (cosmetic).
- One `setTimeout`, set once on mount, actually fires the redirect via
  `window.location.href = destinationUrl` after `seconds * 1000` ms.
- Both timers are cleared in the `useEffect` cleanup function, so if the
  component unmounts (or the user cancels) before the timeout fires, no
  redirect happens.

That's the whole pattern — everything else in the component is UX
scaffolding around it.

## Why this version differs from a typical "fake landing page" redirect

A few deliberate choices, and why they matter:

1. **"Continue now" and "Cancel" buttons are always present.**
   Forcing navigation with zero user control is a recognized dark
   pattern and also an accessibility failure — WCAG 2.2.1 ("Timing
   Adjustable") requires that users be able to turn off, adjust, or
   extend a time limit unless it's essential (e.g. an auction). A
   redirect to an app store is never essential in that sense, so it
   needs an out.

2. **Cancelling actually cancels.**
   `handleCancel` clears both timers, so nothing fires later. A lot of
   sloppy implementations only hide the UI but leave the `setTimeout`
   running in the background.

3. **`aria-live="polite"` announcement.**
   Screen reader users get a single spoken notice that a redirect is
   pending and how to stop it, instead of silently being moved to a
   new page with no warning.

4. **`prefers-reduced-motion` respected globally** (see
   `app/globals.css`) — the countdown ring's animation still runs (it's
   functional, not decorative), but any purely decorative transitions
   in a real project should honor this.

5. **No fabricated trust content.**
   No fake user counts, no unverifiable "trusted platform" badges, no
   money-earning claims. Swap the copy in `app/page.tsx` for whatever
   is actually true about your destination.

## Adapting it for a real use case

Reasonable places to use this pattern:

- Post-checkout confirmation → redirect to an order status page.
- OAuth/SSO callback → redirect back into your app after auth.
- "Your file is ready" → redirect to a signed download URL.
- Deprecated-URL migration → redirect visitors to the new location.

For all of these, keep the manual override buttons. If the redirect
target is something the user hasn't already explicitly chosen (e.g. an
app store link they didn't ask for), that's a sign the auto-redirect is
the wrong tool — a plain link or button is more honest.
