import { defineConfig } from 'vite'
import { createViteConfig } from '@atomazing-org/vite-config'

// The built remote is served from /remote/. Without base the browser looks for its CSS in the site root.
// NO_BASE=1 reproduces that failure.
const buildBase = process.env.NO_BASE ? '/' : '/remote/'

export default defineConfig(({ command }) => createViteConfig({
	base: command === 'build' ? buildBase : '/',
	checkTypescript: false,
	server: {
		port: 3001,
	},
	moduleFederationOptions: {
		name: 'remote',
		exposes: {
			'./mount': './src/mount.jsx',
		},
	},
}))
