# Changelog

Dates are npm publish dates. Entries for 0.2.0–0.2.11 were restored from the published packages and the git history.

## 0.3.0 — unreleased

- Security: Vite 7.0.5 → 7.3.8. Versions 7.0.0–7.3.7 have a critical vulnerability in a development server that is
  open to the network. The package pins Vite exactly, so set the same version in your app: `vite@7.3.8`.
- Changed: `@module-federation/vite` 1.6.0 → 1.26.1.
- Changed: newer versions within the same major line for `@vitejs/plugin-react` (4.7.0), Lingui (5.9.5),
  `vite-plugin-pwa` (1.3.0), Workbox (7.4.1), `vite-plugin-checker` (0.14.5) and `vite-plugin-qrcode` (0.4.1).
- Changed: type generation (`dts`) is off unless you turn it on in `moduleFederationOptions`. Newer plugin versions run
  it on every build, log an error when there is no `tsconfig.json` and put type archives into `dist`.

**Updating several apps.** If they share React through `shared`, update the host first and the remotes after it. A host on
0.2.x with a remote on 0.3.0 shows a blank page with no error in the console; a host on 0.3.0 works with remotes on
0.2.x. Without `shared` both orders work.

## 0.2.12 — unreleased

- Added: `enableI18n`. The misspelled `enableI8n` still works and prints a deprecation warning.
- Added: `LICENSE` (MIT, as already declared in `package.json`), `repository` and `bugs` links, this changelog.
- Added: [guide for moving from create-react-app](./docs/migrate-from-create-react-app.md).
- Added: `pnpm example:react17` installs and starts the React 17 + React 19 example with one command.
- Fixed: Babel plugins are passed by full path. Under pnpm they were found only when Vite was started by a pnpm
  command; `node node_modules/vite/bin/vite.js`, editors and test runners failed with
  `Cannot find package '@emotion/babel-plugin'`.
- Fixed in the docs: the `remotes` example used the string form `remote@url`, which fails to load a remote built with
  `@module-federation/vite`. The object form with `type: 'module'` is required.
- Fixed in the docs: the steps for a new app missed `@emotion/react` and `@types/node`, so the first build failed.

## 0.2.11 — 2026-02-19

- README only.

## 0.2.10 — 2026-02-18

- Fixed: `postinstall` no longer fails when `dist` is missing.
- Example screenshots are included in the package.

## 0.2.9 — 2026-02-18

- Changed: every dependency is pinned to an exact version, including Vite (7.0.5).
- Added: `@emotion/babel-plugin` as an explicit dependency; the config already used it.
- Added: `examples/basic` and `examples/microfrontends`.

## 0.2.8 — 2026-01-30

- Changed: `@module-federation/vite` (1.6.0), `@vitejs/plugin-react` (4.6.0) and `@vitejs/plugin-basic-ssl` (2.1.0)
  are pinned to exact versions. Before that they were ranges, so a reinstall could bring a newer plugin.

## 0.2.7 — 2025-10-21

- Added: log messages about enabled features, JSDoc for `createViteConfig`, extended README.

## 0.2.6 — 2025-08-26

- Added: `reactPluginOptions`, passed to `@vitejs/plugin-react`.

## 0.2.5 — 2025-08-15

- Added: `checkTypescript` to turn the type checker off.

## 0.2.4 — 2025-08-06

- Changed: React is no longer shared between Module Federation apps by default. Set `shared` yourself if you need it.

## 0.2.1–0.2.3 — 2025-08-05

- Changed: the default PWA `registerType` is `autoUpdate` instead of `prompt`.
- Changed: type declarations in the shared `tsconfig.json`.

## 0.2.0 — 2025-08-05

- Added: `createViteConfig` accepts every option of the Vite `UserConfig`.
