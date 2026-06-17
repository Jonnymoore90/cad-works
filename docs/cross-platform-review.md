## Cross-Platform Review (Web Shell)

### Desktop (≥1280 px)
- Header sticks with blur; hero copy + spotlight grid aligned side-by-side without overflow.
- `motion-*` animations trigger once, no layout shift after initial render.
- Footer contrast verified against WCAG AA (white text on `#020617`).

### Tablet (768–1023 px)
- Hero layout collapses gracefully: CTA form remains centered with max width 32rem.
- Spotlight cards render in two-column grid; button cluster wraps without overlap.
- Dashboard cards maintain `space-y-12` rhythm; no horizontal scrolling.

### Mobile Portrait (375–667 px)
- Header CTA buttons hidden per existing nav (hamburger to consider in future release).
- Hero tagline/heading center-aligned; form uses full-width inputs with tap targets ≥48 px.
- CTA buttons stack with `gap-4`, ensuring 16 px margin from screen edge.

### Mobile Landscape (667×375)
- Hero form stays within viewport height (<540 px) due to `py-20`; no clipping.
- Footer columns compress into single column, maintaining readable spacing.

### Native Wrapper Considerations
- All new assets are SVG (vector) — confirmed they render in Safari/Chrome; convert to PNG for Android WebView fallback if needed.
- Animations rely on CSS only; ensure mobile wrapper injects the same `globals.css` to preserve transitions.
- Documented additional tasks in `docs/mobile-app-readiness.md` for asset exports and navigation parity.





