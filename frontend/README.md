# Low-Light Lab — frontend

React + TypeScript interface for the classical low-light enhancement study in the
parent project. The Python analysis code is unchanged and remains the source of
truth for the enhancement methods.

## Stack

- **React 19** with **TypeScript** (strict)
- **Vite** for dev server and production builds
- Hand-written **CSS Modules** plus shared design tokens — no UI framework

## Getting started

```bash
cd frontend
npm install
npm run dev
```

The dev server runs at <http://localhost:5173>.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run preview` | Serve the production build locally |

## Structure

```text
frontend/
├── index.html
├── src/
│   ├── App.tsx                     # page composition
│   ├── main.tsx                    # React entry point
│   ├── components/
│   │   ├── layout/                 # SiteHeader, SiteFooter
│   │   ├── sections/               # Hero, Workbench, MethodsOverview
│   │   ├── ui/                     # shared icons and SectionHeading
│   │   └── workbench/              # upload, controls, comparison slider, stats, histogram chart, compare-all, download
│   ├── data/methods.ts             # metadata mirroring the Python methods
│   ├── hooks/                      # useImageUpload, useEnhancement
│   ├── lib/                        # api client, file validation, download helpers
│   ├── styles/                     # design tokens + global base styles
│   └── types/                      # shared TypeScript types
└── vite.config.ts
```

## Conventions

- Design decisions live in `src/styles/tokens.css`; components consume variables
  rather than hard-coding colours or spacing.
- Component styles are scoped CSS Modules next to each component.
- `src/data/methods.ts` mirrors `src/lowlight_enhancement.py`. Update it when a
  backend parameter changes so the interface never advertises unsupported options.
- The interface is intentionally dark-first: the subject is night imagery.

## Status

Complete workbench: drag-and-drop image upload with validation and preview,
enhancement controls for every method, interactive before/after comparison slider,
stats comparison, a live histogram chart for the original and enhanced images,
a “Compare all methods” section (original + all 3 methods, with download
each, plus one overlaid histogram), and
enhanced-image download — all wired to the local Flask API.
