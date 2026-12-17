# Move a create-react-app project to Vite

Checked on 17 December 2026 on a clean `create-react-app` 5.1.0 project (React 19, `react-scripts` 5.0.1) with an
environment variable and a `setupProxy.js` added: the build, the dev server with the proxy and the test all work after
these steps. A real project will have more to fix; the list at the end names what this guide does not cover.

Do it in a separate branch and commit the working state first.

## 1. Replace the packages

```bash
npm uninstall react-scripts http-proxy-middleware
npm install @emotion/react
npm install -D @atomazing-org/vite-config vite@7.3.8
```

- `@emotion/react` is required: the config compiles JSX through Emotion. Without it the build stops at
  `failed to resolve import "@emotion/react/jsx-runtime"`. If you do not use Emotion, you can pass
  `reactPluginOptions: { jsxImportSource: 'react' }` instead.
- Keep `vite` on the version the package uses (7.3.8 in 0.3.0, 7.0.5 in 0.2.x), so that two copies do not get installed.

npm runs the package setup script, which creates `tsconfig.json` and `vite.config.ts` if they are missing. pnpm skips
such scripts by default; create the files yourself.

## 2. Write `vite.config.ts`

```ts
import { createViteConfig } from '@atomazing-org/vite-config'

export default createViteConfig({
	checkTypescript: false, // the project has no TypeScript yet
	envPrefix: ['VITE_', 'REACT_APP_'], // keep the old variable names
	server: {
		port: 3000,
		proxy: {
			'/api': { target: 'http://127.0.0.1:4000', changeOrigin: true },
		},
	},
	build: {
		outDir: 'build', // create-react-app used this folder, Vite uses dist
	},
})
```

Move the rules from `src/setupProxy.js` or the `proxy` field of `package.json` to `server.proxy`, then delete the old
file. For a project that already has TypeScript, install `typescript` and `@types/node` and remove
`checkTypescript: false`.

## 3. Move `index.html`

Move `public/index.html` to the project root. Remove every `%PUBLIC_URL%` and add the entry script before `</body>`:

```html
<script type="module" src="/src/index.jsx"></script>
```

## 4. Rename files with JSX

Vite does not read JSX in `.js` files: the build stops at `Expression expected`. Rename them to `.jsx`, including
`src/index.js` and the tests. Imports without an extension keep working.

## 5. Replace `process.env`

Change `process.env.REACT_APP_NAME` to `import.meta.env.REACT_APP_NAME` everywhere in `src`.

**The build does not catch this one.** It passes, and the value is silently `undefined`; in development the page stays
blank. Search the code for `process.env` before you go on. `NODE_ENV` is the exception: `process.env.NODE_ENV` works.

## 6. Tests

Jest came with `react-scripts`. The shortest way is Vitest:

```bash
npm install -D vitest@3.2.4 jsdom
```

```ts
// vite.config.ts, next to build
test: {
	globals: true, // your test section replaces the one from the package
	environment: 'jsdom',
	setupFiles: './src/setupTests.js',
},
```

Tests that use `jest.fn()` or `jest.mock()` need `vi` instead of `jest`.

## 7. Scripts

```json
"scripts": {
	"start": "vite",
	"build": "vite build",
	"preview": "vite preview",
	"test": "vitest"
}
```

Add `.__mf__temp` to `.gitignore` if you use Module Federation.

## Check

1. `npm run build` passes and `npm run preview` shows the app.
2. `npm start` opens the app, and a request to your API goes through the proxy.
3. Values from `.env` are visible on the page, not `undefined`.
4. `npm test` passes.

## Not covered

- SVG files imported as components (`import { ReactComponent as Logo }`) need a plugin such as `vite-plugin-svgr`.
- The `react-app` ESLint preset came with `react-scripts`; install it separately or replace it.
- A service worker from create-react-app has to be replaced: see the PWA section of the [README](../README.MD).
- Imports from `src` without a path (`baseUrl`) work only if they are listed in `paths` of `tsconfig.json`.
- Ejected projects and custom webpack settings.
