# GT-FITNESS — Earn it.

Cinematic single-page website for GT-Fitness, a premium strength & conditioning gym in Co. Clare, Ireland.

Dark industrial design (`#0B0B0B` charcoal, `#F5F5F5` bone, `#CCFF00` neon lime), Anton display type, Space Grotesk body, film grain and heavy vignettes throughout.

## Highlights

- **Scroll-scrubbed hero** — an 8s Seedance 2.0 chalk-cloud clip driven frame-by-frame by scroll position (GSAP ScrollTrigger pin + lerped `video.currentTime`), with "GT-FITNESS / Earn it." punching in.
- **Philosophy** — one line revealed per scroll step in a pinned section.
- **Training programs** — bento grid with AI-generated video backgrounds and neon hover states; collapses to a touch-swipeable snap carousel on mobile.
- **Coaches** — monochrome editorial portrait grid with hover lift.
- **Results strip** — animated stat counters.
- **Pricing** — three tiers with the featured "Fit Clare" tier in a neon glow border and a "First week free" badge.
- **Footer** — schedule table, dark-inverted OpenStreetMap centered on Ennis, newsletter form.

## Run locally

```bash
node server.js
```

Then open http://localhost:4173. The bundled server supports HTTP Range requests, which the video scrubbing relies on. No build step, no dependencies.

## Stack

Vanilla HTML/CSS/JS + GSAP 3 (ScrollTrigger) from CDN. Video and imagery generated with Seedance 2.0 via the Magnific MCP.
