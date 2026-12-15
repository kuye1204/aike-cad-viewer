# Testing

## Automated tests

```bash
npm test
```

The Node test suite runs without a browser and checks:

- Vue/Vite entry points and build config
- presence of the STEP, STL, DXF and PDF adapters
- local providers do not perform network calls
- synthetic STL/DXF/STEP/PDF fixtures are valid
- grid-toggle wiring in `App.vue` and `ThreeViewport.vue`
- UI copy and community build label
- the shipped STEP WASM asset is present

Expected for v0.3.1: **11 tests, 0 failures**.

## Type check and build

```bash
npm run build
```

This runs `vue-tsc --noEmit` before Vite bundling.

## Manual browser checks

1. `npm ci && npm run prepare:wasm && npm run dev`.
2. Open `examples/demo.step`, `demo.stl`, `demo.dxf`, `demo.pdf`.
3. Confirm each file renders and appears in the session list.
4. Toggle the 3D grid, shading modes and view presets.
5. Add an annotation and export annotation JSON.
6. Confirm the status bar reports a successful open.

The release screenshots in `screenshots/` were captured with these synthetic files at 1440×1000.

## Known limitations

- No browser E2E test runner is included.
- Parsing runs on the main thread; very large files can block the UI.
- Step/STL measurements are mesh-approximate.
