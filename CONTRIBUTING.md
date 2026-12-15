# Contributing

Thanks for considering a contribution to AIKE CAD Viewer Community.

## Before you start

- Search existing issues first.
- Open an issue for a new format or large parser change before coding.
- Do not include real customer drawings, private design files, credentials or internal endpoints.
- Use synthetic fixtures only.

## Development

```bash
npm ci
npm run prepare:wasm
npm test
npm run build
npm run dev
```

## Pull request checklist

- [ ] One focused change per PR.
- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] No real customer files or secrets are committed.
- [ ] New dependencies have compatible licenses and are listed in `THIRD_PARTY_NOTICES.md`.
- [ ] README/docs updated for user-visible behavior.

## Code style

- TypeScript strict-friendly code; keep adapter interfaces and viewport components separated.
- Do not silently add network calls to local providers.
- Keep the original file read-only; exports are separate artifacts.
- Add a synthetic fixture and a test when adding parser behavior.

## License

By contributing, you agree that your contributions are licensed under the Apache License 2.0. Third-party components remain under their own licenses.
