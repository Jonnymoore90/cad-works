## Mobile App Readiness Checklist

### Assets & Theming
- Primary logo (`/assets/logo-mark.svg`) scales cleanly down to 32×32 — export 1024×1024 PNG for native app stores.
- Hero illustration (`/assets/hero-art.svg`) is static; for native wrappers, prerender to WebP (~90 KB) or use Lottie if motion is required.
- Reuse Tailwind spacing tokens (`px-4 sm:px-6 lg:px-8`, `py-16`) as design tokens inside React Native/Capacitor for consistent rhythm.

### Motion & Reduced Motion
- New `motion-*` utility classes rely on CSS keyframes with `prefers-reduced-motion` guard. For React Native, mirror with `Animated` + `useReducedMotion()` (Framer Motion) or disable entirely for accessibility.
- Animations are entry-only; no infinite loops. Most views can hydrate instantly without heavy RAF usage.

### Navigation & Layout
- Header/Footer collapse gracefully on <640 px; replicate structure as sticky top bar + tab footer in native.
- CTA buttons grouped with `flex-wrap` ensuring buttons never overflow on narrow viewports.
- Form layouts rely on single-column stacks—trivial to port using React Native Paper or native-base components.

### Data & Offline Considerations
- API interactions use `fetch` with JSON bodies; swap to Axios or React Query when integrating offline cache.
- Prisma-backed endpoints require network; consider stubbing `/api/cad` in-device for preview-only mode.

### Performance Targets
- Hero art + shared bundle total ≤110 kB for web. On mobile shell, lazy-load hero SVG after initial route render to keep TTI under 2 s.
- Monitor memory when embedding SVG; convert to static PNG for low-end Android if GPU thrashing observed.

### Next Steps
- Generate vector logo variants (light/dark) and export `favicon.ico`, `app-icon.png`, `splash.png` for Capacitor.
- Evaluate bottom sheet UX for design cards (`spotlightItems`) in native; current layout maps to `FlatList` with `snapToOffsets`.





