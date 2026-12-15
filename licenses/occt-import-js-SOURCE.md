# occt-import-js 0.0.23 — Source Availability and Relinking Notice

`occt-import-js` is licensed under **LGPL-2.1**; the full license text is in `occt-import-js-LICENSE.md`.

- Upstream project: https://github.com/kovacsv/occt-import-js
- Tag `0.0.23` and repository license `LGPL-2.1` verified through the GitHub API on 2026-12-15.
- Version used by this release: `0.0.23` (see `package-lock.json` for the integrity hash).
- The shipped `public/occt-import-js.wasm` and JS wrapper are the unmodified upstream distribution assets.
- Corresponding source means the upstream `occt-import-js` source at tag `0.0.23` and the Open CASCADE source it builds against, as published by the upstream project.

## Relinking

The WASM and JS assets are loaded as a separate replaceable component. A distributor can replace `public/occt-import-js.wasm` and the matching JS module with a compatible build without modifying the AIKE-authored application source.

## Source offer

Effective upon public release, for at least three years from the date this release is distributed, AIKE will provide the corresponding source for the shipped unmodified `occt-import-js` component on request through:

`https://github.com/kuye1204/aike-cad-viewer/issues`

The upstream repository and tag above are also the primary source location. This offer is in addition to, and does not restrict, rights under LGPL-2.1.

No AIKE license terms are intended to restrict the LGPL-2.1 rights in this component.
