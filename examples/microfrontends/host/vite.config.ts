import { defineConfig } from 'vite'
import { createViteConfig } from '@atomazing-org/vite-config'

export default defineConfig(({ mode }) => {

	return createViteConfig({
		server: {
			port: 3000,
		},
		moduleFederationOptions: {
			name: 'host',
			filename: 'remoteEntry.js',
			remotes: {
				'remote': {
					type: 'module',
					name: 'remote',
					entry: mode === 'development' ?
						'http://localhost:3001/remoteEntry.js'  // В разработке remote работает на отдельном порту
						: '/remote/remoteEntry.js', // После сборки оба приложения лежат на одном адресе, remote — в папке /remote/
				},
			}
		},
	})
})
