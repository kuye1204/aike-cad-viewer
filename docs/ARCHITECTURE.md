# Architecture

## Overview

```text
Browser
  ├── App.vue (session state, toolbar, inspector, annotations)
  ├── adapters/ (format detection + parsing)
  │   ├── step.ts -> occt-import-js WASM
  │   ├── stl.ts  -> Three.js STLLoader / binary reader
  │   ├── dxf.ts  -> dxf-parser -> SVG shapes
  │   └── pdf.ts  -> pdfjs-dist
  ├── components/
  │   ├── ThreeViewport.vue (Three.js scene, grid, shading, measurement)
  │   ├── DxfViewport.vue (SVG rendering, layers, free-point measure)
  │   └── PdfViewport.vue (PDF.js canvas pages)
  └── api/ (local providers + future contracts)
```

There is no server in the current release. `src/api/local.ts` implements in-memory/session providers, and `src/api/contracts.ts` documents future provider seams (file, project, auth, annotation, version). The local provider does not call the network.

## Load flows

1. User selects or drops a file.
2. `utils/file.ts` checks the extension against the supported list.
3. `adapters/index.ts` dispatches by extension.
4. The adapter returns a `LoadedFile` document (`three-d`, `dxf`, or `pdf`).
5. `App.vue` selects it and renders the matching viewport.

Large files trigger a warning before parsing. Parsing is performed in the main thread in this release; a Worker-based parser is a future improvement.

## Rendering

- **ThreeViewport** creates a Three.js scene, camera, lights, grid helper and controls. It supports view presets, grid visibility, shading modes, edge rendering, mesh picking, measurement and PNG capture.
- **DxfViewport** converts parsed entities into SVG paths and supports pan/zoom, layer visibility and free-point measurement.
- **PdfViewport** uses a local worker from `pdfjs-dist` and renders pages to canvas.

## State and persistence

Files and annotations live in the current browser session. There is no database. Annotation JSON can be exported; the original CAD/PDF file is never modified.

## Provider contracts

`FileProvider`, `ProjectProvider`, `AuthProvider`, `AnnotationProvider` and `VersionProvider` in `src/api/contracts.ts` are extension points. Any future remote adapter must enforce authorization server-side and must not assume local-file access is a permission boundary.
