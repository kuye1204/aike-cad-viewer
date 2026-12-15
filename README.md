# AIKE CAD Viewer

[中文说明](README.zh-CN.md) · [Architecture](docs/ARCHITECTURE.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

AIKE CAD Viewer is a local-first browser viewer for industrial 2D/3D files. It opens STEP/STP, STL, DXF and PDF files entirely in the browser, with orbit/pan/zoom, grid and shading controls, layer toggles, measurement, annotations and PNG/JSON export.

> Community edition v0.3.1. Files are parsed locally and are not uploaded to a server. No real customer drawings or project data are included; all demo files are synthetic.

## Case study / 案例文档

How AIKE moved from industrial CAD/CAM and local software work to a multi-agent engineering workflow, and how these two community releases were prepared:

- [English case study](docs/case-study/CASE-STUDY.md)
- [中文案例](docs/case-study/CASE-STUDY.zh-CN.md)
- [Six-month maintenance roadmap](docs/case-study/MAINTENANCE-ROADMAP.md)

## Features

- **STEP / STP**: triangulated preview through Open CASCADE (`occt-import-js` WASM).
- **STL**: ASCII and binary STL, with a large-file binary reader.
- **DXF**: ASCII DXF subset rendered to SVG; layer visibility, pan/zoom and free-point measurement.
- **PDF**: multi-page PDF.js canvas viewer with page/zoom controls.
- **3D workspace**: orbit/pan/zoom, view presets, grid toggle, shaded/edge/wireframe modes, color presets and original-color preservation.
- **Inspection**: approximate measurement, mesh selection, project notes and annotation JSON export.
- **Local only**: no backend, no account, no upload, no telemetry.

### Format limitations

- STEP/STP and STL are triangulated previews; measurements are approximate.
- STL has no standard unit; confirm mm/in before using dimensions.
- DXF support is an ASCII subset (LINE, LWPOLYLINE, POLYLINE, CIRCLE, ARC, TEXT, MTEXT); blocks, dimensions and splines are not fully supported.
- DWG, NX PRT and SolidWorks files are not supported.
- The current release is a browser web app, not a packaged desktop binary.

## Tech stack

- Vue 3, TypeScript, Vite
- Three.js
- `occt-import-js` (Open CASCADE WASM)
- `dxf-parser`
- PDF.js (`pdfjs-dist`)
- Node built-in test runner

## Requirements

- Node.js `^20.19.0 || >=22.12.0`
- npm
- A modern browser with WebAssembly support

## Install and run

```bash
npm ci
npm run prepare:wasm   # copies occt-import-js.wasm into public/ (already included in this release)
npm run dev
```

Open `http://127.0.0.1:5173`.

Production build and local preview:

```bash
npm run build
npm run preview -- --port 4173
```

Open `http://127.0.0.1:4173`.

## Demo files

Synthetic files are in `examples/`:

| File | Description |
|---|---|
| `demo.step` | Plate with three holes, generated with Open CASCADE |
| `demo.stl` | Six-facet pyramid |
| `demo.dxf` | 120 × 80 mm plate with four circles and layers |
| `demo.pdf` | Two-page PDF fixture |

Drag a file into the window or use **打开工程文件 / Open file**.

## Tests

```bash
npm test
```

The suite checks entry points, adapters, local-provider boundaries, synthetic demo assets, grid-toggle wiring, UI copy and the shipped WASM asset. Expected result for v0.3.1: **11 tests, 0 failures**.

The build type-checks the Vue/TypeScript source:

```bash
npm run build
```

## Screenshots

See [`screenshots/`](screenshots/):

- `welcome.png`
- `viewer-step.png`
- `viewer-stl.png`
- `viewer-dxf.png`
- `viewer-pdf.png`

All screenshots use the synthetic demo files.

## Project layout

```text
aike-cad-viewer/
├── src/
│   ├── adapters/          STEP, STL, DXF, PDF loaders
│   ├── components/        Three.js, DXF and PDF viewports
│   ├── api/               local provider and future provider contracts
│   ├── types/             viewer types
│   └── utils/             file helpers
├── examples/              synthetic demo files
├── public/                shipped occt-import-js.wasm
├── scripts/               WASM copy helper
├── tests/                 Node test suite
├── screenshots/
├── docs/
├── licenses/              third-party license texts
├── .github/ISSUE_TEMPLATE/
├── AGENTS.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── LICENSE                Apache License 2.0
└── THIRD_PARTY_NOTICES.md
```

## Third-party licensing

The project is released under Apache License 2.0. **`occt-import-js` / Open CASCADE is LGPL-2.1** and is shipped as a separate WASM/JS component. Its license text is included at `licenses/occt-import-js-LICENSE.md`; see `THIRD_PARTY_NOTICES.md` for the source-availability and relinking notice. Review this before commercial redistribution.

## Data and safety

- Files stay in the browser session; nothing is uploaded.
- Annotations are session-scoped; export JSON before closing.
- Do not commit real customer drawings or project files.
- The release does not include the original internal Git history.

## Status

Community edition v0.3.1 — packaged from the existing AIKE CAD Viewer frontend with public documentation, tests, screenshots and sanitized local-only copy. See [CHANGELOG.md](CHANGELOG.md).
