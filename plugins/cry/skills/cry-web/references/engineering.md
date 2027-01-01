# Engineering

## Code structure

- Small page: one `index.html`, one CSS file, one JS file, no build step. Split only when a file gets hard to read.
- Next.js: App Router, TypeScript `strict`, Tailwind for styling. Server components by default; `"use client"` only on the small part that needs interaction.
- Colours, spacing and font sizes come from the tokens in one file, never typed again inside a component.
- No component library, state library or animation library until the page needs one. Name it, say why and ask first. For dialogs, menus and tables in Next.js, suggest shadcn/ui: its code lives in the project and can be changed freely.

## Data and React

- Independent requests run in parallel, never one after another. Slow parts stream behind `Suspense`, so the rest of the page shows first.
- Pass client components only the fields they use.
- Compute what can be computed during render; no effect just to copy state. Never define a component inside another one.
- Import directly from the module, not through a barrel file. Heavy parts (charts, editors, maps) load only when needed.
- Never keep one user's request data in a module-level variable on the server: another user may receive it.

## Speed

- Measure before optimising, change only what the measurement points to, then report before and after under the same conditions. Without a measurement, call it a guess.
- Targets: LCP at most 2.5 s, INP at most 200 ms, CLS at most 0.1 (Google's "good" limits, taken over 75% of real visits; a local run is only an indication).
- Starting budget for a public page: under 1.5 MB in total, JavaScript under 300 KB compressed, fonts under 100 KB. Going over needs a reason.
- Images: AVIF or WebP, sized for where they appear, always with `width` and `height`; lazy-load only those below the first screen. Fonts: only the weights used, with the Vietnamese subset.

## Security

- Keys and secrets stay on the server. Anything in browser code or a `NEXT_PUBLIC_` variable is public.
- Check input and permissions on the server for every request, server actions included. Checks in the browser are only for convenience.
- Show user text as text, never as HTML. If HTML is needed, sanitise it first.
- HTTPS everywhere. Pin the version of third-party scripts and keep them few.

## Deploy

- Before putting a site on a service that can bill automatically, read its current pricing pages and tell the user the worst case if a bot hits the site: which limits are hard stops (a free plan that refuses requests) and which are only warnings (budget emails). Prefer a setup where a free plan's hard stop sits in front of the paid parts, keep storage private behind that layer, and make the upload script refuse to go past the free storage size.
- After a deploy, test the live address, not only the local server: the main action from start to end, a refused wrong input, sign-in and sign-out, private files returning 404, the real response headers (not the config), and one desktop and one phone screenshot. Keep test visits out of the statistics (sign in as admin first) and tell the user which counts the test still left behind. Check secrets by name, length or format only, never print their values, and report a weak production password.

## SEO (public pages only)

- Each page has its own title and description, one clear `h1`, a readable URL, a canonical link and a preview image for sharing. The site has a sitemap.
- Before launch, check that no `noindex` or robots rule left from testing blocks it. Internal tools do the opposite: `noindex` plus a login, since `noindex` alone protects nothing.
