# Changelog

All notable changes to AIKE CAD Viewer Community are documented here.

## [0.3.1] - 2026-12-15

### Added

- First public community candidate packaged from the existing AIKE CAD Viewer frontend.
- Local-first STEP/STP, STL, DXF and PDF viewers.
- 3D view presets, grid toggle, shading modes, color presets and original-color option.
- DXF layer controls and free-point measurement.
- Project annotations with JSON export and PNG capture.
- Synthetic demo files for all four formats.
- English and Chinese READMEs, architecture and testing docs.
- Node test suite (11 tests), screenshots and issue templates.
- Apache 2.0 project license and LGPL/third-party notices.

### Changed for open-source distribution

- Removed internal delivery notes, file manifests, backup source copies and internal build labels.
- Replaced future-integration wording with a neutral local-first provider description.
- Included the `occt-import-js` WASM asset and its LGPL-2.1 notice.
- Removed the broken placeholder functional test and unused Vitest dependency.
- Added `npm test` using the Node test runner.

### Known limitations

- Browser web app only; no packaged desktop binary.
- STEP/STL are triangulated previews; measurements are approximate.
- DXF support is an ASCII subset; DWG/NX/SolidWorks are not supported.
- Large-file parsing is not worker-isolated.
