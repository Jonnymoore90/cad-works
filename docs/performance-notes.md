## Performance Snapshot (Nov 2025)

- **Build status:** `npm run build` passes without warnings (see CI output captured on 2025-11-07).
- **Bundle size:** First load JS 110 kB on home page, shared bundle 102 kB (Next.js report).
- **Static rendering:** All marketing/auth/dashboard routes render as static or cached (no blocking server components).
- **Hero art:** New SVG background served once from `/assets/hero-art.svg` (~90 KB); `prefers-reduced-motion` honoured for motion classes.
- **Animation system:** Keyframes execute with `prefers-reduced-motion: reduce` guard to avoid layout thrash on low-powered devices.
- **Assets:** Logo (`/assets/logo-mark.svg`) and favicon use pure vector shapes (<5 KB).
- **Next.js optimizations:** Metadata now defines `metadataBase` to avoid runtime warnings, and Prisma typings updated to keep server cold-start minimal.

### Suggested Lighthouse Benchmarks
- Desktop target: Performance ≥ 95, LCP ≤ 1.8 s (hero content above-the-fold).
- Mobile target: Performance ≥ 85, ensure hero SVG stays <100 KB and lazy-load future graphics before shipping.
- Run `npx @next/bundle-analyzer` before launching paid campaigns.





