import { defineConfig } from 'vite'
import { createViteConfig } from '@atomazing-org/vite-config'

export default defineConfig(({ mode }) => createViteConfig({
	checkTypescript: false,
	server: {
		port: 3000,
	},
	moduleFederationOptions: {
		name: 'host',
		remotes: {
			remote: {
				type: 'module',
				name: 'remote',
				entry: mode === 'development'
					? 'http://localhost:3001/remoteEntry.js'
					: '/remote/remoteEntry.js',
			},
		},
	},
}))
