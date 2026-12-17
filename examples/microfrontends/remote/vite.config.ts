import { defineConfig } from 'vite'
import { createViteConfig } from '@atomazing-org/vite-config'

const isDevHost = process.env.npm_lifecycle_event === 'dev:host'

const DEV_ENABLE_HTTPS = isDevHost // Enable HTTPS with npm run dev:host
const DEV_ENABLE_PWA = false

export default defineConfig(({ command, isPreview }) => createViteConfig({
	// После сборки хост ждёт remote в папке /remote/: без base браузер ищет его файлы в корне сайта
	base: command === 'build' || isPreview ? '/remote/' : '/',
	server: {
		port: 3001,
	},
	moduleFederationOptions: {
		name: 'remote',
		filename: 'remoteEntry.js',
		exposes: {
			'./mount': './src/mount.tsx',
		}
	},
	enableDevPwa: DEV_ENABLE_PWA,
	enableHttps: DEV_ENABLE_HTTPS,
	enableI18n: false,
	preview: {
		port: 3001,
	},
}))
