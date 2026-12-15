# Third-Party Notices

AIKE CAD Viewer Community is licensed under the Apache License 2.0. Third-party components remain under their own licenses.

## Direct dependencies

| Component | Version | License | Notes |
|---|---|---|---|
| Vue | 3.5.x | MIT | UI framework |
| Three.js | 0.181.x | MIT | 3D rendering |
| `dxf-parser` | 1.1.2 | MIT | DXF parsing |
| `pdfjs-dist` | 5.x | Apache-2.0 | PDF rendering |
| `occt-import-js` | 0.0.23 | **LGPL-2.1** | STEP/STP WASM bindings to Open CASCADE |
| Vite | 7.x | MIT | Build tool |
| `@vitejs/plugin-vue` | 6.x | MIT | Vue plugin |
| TypeScript | 5.9.x | Apache-2.0 | Type checking |
| `vue-tsc` | 3.x | MIT | Vue type checker |
| `@types/three` | 0.181.x | MIT | Type definitions |

Transitive dependency versions and licenses are recorded in `package-lock.json` and each package's license file.

## Open CASCADE / occt-import-js notice

`occt-import-js` is distributed under **GNU Lesser General Public License 2.1 (LGPL-2.1)**. The full license text is included at `licenses/occt-import-js-LICENSE.md`.

- Upstream project: https://github.com/kovacsv/occt-import-js
- Upstream source: use the repository above at the release matching version `0.0.23` (see `package-lock.json` for the exact integrity hash).
- The shipped `public/occt-import-js.wasm` and the JS wrapper are separate, replaceable components used by the viewer through a documented JavaScript interface.
- If you redistribute a modified version of the LGPL component, publish the corresponding source and preserve the license notice. If you need to relink against a modified version, the WASM asset is loaded from `public/occt-import-js.wasm` and can be replaced independently.

This notice is a practical summary, not legal advice. Confirm your distribution obligations with counsel before commercial redistribution.

## Branding

The AIKE name and marks identify the project. The source-code license does not grant a separate trademark license.
