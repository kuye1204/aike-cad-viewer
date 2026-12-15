# AGENTS.md

Guidance for automated contributors and maintainers.

## Commands

```bash
npm ci
npm run prepare:wasm
npm test
npm run build
npm run dev
```

## Ground rules

- This is a local-first browser application. Do not introduce a backend, account system or telemetry without an explicit issue.
- Never add real customer drawings, project files, credentials or private endpoints.
- Keep parsing local; do not add a network upload.
- Keep `src/api/contracts.ts` as a provider seam; do not claim server authorization exists in this release.
- Keep the original input file untouched; export annotations/screenshots separately.
- Use synthetic fixtures in `examples/` for tests and screenshots.
- When adding a dependency with a non-MIT/Apache license, update `THIRD_PARTY_NOTICES.md` and include the license text under `licenses/`.
- The shipped `public/occt-import-js.wasm` is LGPL-2.1; do not remove its notice or relicensing information.
