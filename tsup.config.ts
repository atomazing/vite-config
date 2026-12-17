import { defineConfig } from 'tsup'
import type { Plugin } from 'esbuild'

// Permissions setting Plugin (needed for macOS & Linux)
const executablePlugin = (): Plugin => ({
	name: 'make-executable',
	setup(build) {
		build.onEnd(async () => {
			const { chmod } = await import('fs/promises')
			await chmod('bin/create-manifest.mjs', 0o755)
			await chmod('bin/setup.mjs', 0o755)
		})
	},
})

export default defineConfig([
	{
		entry: ['src/index.ts'], // entry point
		outDir: 'dist', // output directory
		format: ['esm','cjs'], // output formats (ES Modules)
		dts: true, // generate *.d.ts type declarations
		minify: true, // minify output
		clean: true, // clean output directory before build
		sourcemap: true, // generate sourcemaps (useful for debugging)
		shims: true, // import.meta.url in the CommonJS build
		target: 'es2022', // Node.js 20+, required by Vite 7; import.meta needs at least es2020
		skipNodeModulesBundle: true,
		esbuildPlugins: [executablePlugin()],
	},
	{
		entry: ['bin/*'],
		outDir: 'dist/bin',
		clean: true,
		format: ['esm'],
	},
])
