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
│   │   ├── sections/               # Hero, WorkbenchShell, MethodsOverview
│   │   └── ui/                     # shared icons and SectionHeading
│   ├── data/methods.ts             # metadata mirroring the Python methods
│   └── styles/                     # design tokens + global base styles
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

Foundation build: layout, theming, and the static methods overview. Image upload,
the Python API integration, enhancement controls, comparison, and download are
being added incrementally on separate feature branches.
