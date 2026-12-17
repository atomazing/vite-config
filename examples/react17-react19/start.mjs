// Installs both apps if needed and starts their dev servers. Stop with Ctrl+C.
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const apps = [
	{ name: 'remote', port: 3001 },
	{ name: 'host', port: 3000 },
]
const servers = []

const stop = code => {
	for (const { pid } of servers) {
		// the server runs under a shell, so the whole process tree has to go
		if (process.platform === 'win32') {
			spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore' })
		} else {
			try {
				process.kill(-pid)
			} catch {}
		}
	}
	process.exit(code)
}

process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))

for (const { name } of apps) {
	const cwd = path.join(here, name)
	if (fs.existsSync(path.join(cwd, 'node_modules/vite'))) continue
	console.log(`Installing ${name}...`)
	const install = spawnSync('pnpm install --frozen-lockfile', { cwd, shell: true, stdio: 'inherit' })
	if (install.status !== 0) stop(1)
}

for (const { name, port } of apps) {
	// strictPort: the host looks for the remote on port 3001, so a silent switch to another port would break it.
	// 127.0.0.1: by default Vite may listen on IPv6 only, and some VPNs and firewalls block it even locally.
	const server = spawn(`pnpm exec vite --host 127.0.0.1 --port ${port} --strictPort`, {
		cwd: path.join(here, name),
		shell: true,
		detached: process.platform !== 'win32',
		stdio: ['ignore', 'ignore', 'inherit'],
	})
	server.on('exit', code => {
		console.error(`${name} stopped with code ${code}. Is port ${port} busy?`)
		stop(1)
	})
	servers.push(server)
}

const answers = async port => {
	try {
		return (await fetch(`http://127.0.0.1:${port}/`)).ok
	} catch {
		return false
	}
}

for (const { name, port } of apps) {
	let attempts = 120
	while (!(await answers(port))) {
		if (--attempts === 0) {
			console.error(`${name} did not answer on port ${port} in 60 seconds`)
			stop(1)
		}
		await new Promise(resolve => setTimeout(resolve, 500))
	}
}

console.log('\nOpen http://localhost:3000 — a React 17 page with a React 19 screen inside. Ctrl+C to stop.')
