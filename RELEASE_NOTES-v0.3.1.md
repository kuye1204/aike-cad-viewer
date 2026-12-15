# AIKE CAD Viewer Community v0.3.1

First public candidate of AIKE CAD Viewer: a local-first browser viewer for industrial 2D/3D files.

## Highlights

- STEP/STP preview through Open CASCADE (`occt-import-js` WASM).
- STL ASCII/binary viewer with a large-file binary reader.
- DXF ASCII-subset viewer with layer visibility, pan/zoom and free-point measurement.
- PDF.js multi-page viewer.
- Three.js workspace: orbit/pan/zoom, presets, grid toggle, shaded/edge/wireframe modes and color controls.
- Approximate measurement, session annotations and JSON export.
- Synthetic demo files for all four formats.
- English and Chinese documentation, 11 Node tests and 5 screenshots.

## Notes

- Files stay in the browser session; nothing is uploaded.
- Browser web app only; no packaged desktop binary.
- STEP/STL are triangulated previews; measurements are approximate.
- DXF is an ASCII subset; DWG/NX/SolidWorks are not supported.
- `occt-import-js` is LGPL-2.1; see `licenses/occt-import-js-LICENSE.md` and `THIRD_PARTY_NOTICES.md`.

## Screenshots

![STEP viewer](screenshots/viewer-step.png)

More screenshots: `screenshots/`.

## Verification

- `npm test`: 11 tests, 0 failures
- `npm run build` (`vue-tsc --noEmit && vite build`): PASS
- Synthetic STEP, STL, DXF and PDF browser smoke checks: PASS
