// Builds both apps, serves them from one local address and clicks the buttons in headless Chrome.
// Exit code 0: host clicked twice, remote clicked three times, no missing files.
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'

const here = import.meta.dirname
const chromePath = process.env.CHROME ?? {
	win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
	darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
}[process.platform] ?? 'google-chrome'
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }

for (const app of ['remote', 'host']) {
	const build = spawnSync('pnpm build', { cwd: path.join(here, app), shell: true, encoding: 'utf8' })
	if (build.status !== 0) {
		console.error(build.stdout, build.stderr)
		process.exit(1)
	}
}

const probe = `<script type="module">
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
for (let i = 0; i < 100 && !document.querySelector('#remote, #error'); i++) await sleep(50)
for (const id of ['host', 'remote', 'remote', 'remote', 'host']) {
	document.getElementById(id)?.click()
	await sleep(200)
}
const text = [...document.querySelectorAll('h1, h2, button, p')].map(node => node.textContent)
await fetch('/result', { method: 'POST', body: JSON.stringify(text) })
</script>`

const missing = []
let chrome

const finish = code => {
	chrome?.kill()
	process.exit(code)
}

const server = http.createServer((request, response) => {
	const url = request.url.split('?')[0]

	if (url === '/result') {
		let body = ''
		request.on('data', chunk => { body += chunk })
		request.on('end', () => {
			response.end()
			const text = JSON.parse(body)
			const ok = text.includes('host: 2') && text.includes('remote: 3') && missing.length === 0
			console.log(text.join('\n'))
			console.log('missing files:', missing.join(', ') || 'none')
			console.log(ok ? 'OK' : 'FAILED')
			finish(ok ? 0 : 1)
		})
		return
	}

	const file = url.startsWith('/remote/')
		? path.join(here, 'remote/dist', url.slice('/remote/'.length))
		: path.join(here, 'host/dist', url === '/' ? 'index.html' : url)

	if (!fs.existsSync(file)) {
		if (url !== '/favicon.ico') missing.push(url)
		response.writeHead(404).end()
		return
	}

	const data = fs.readFileSync(file)
	response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
	response.end(url === '/' ? String(data).replace('</body>', `${probe}</body>`) : data)
})

server.listen(0, '127.0.0.1', () => {
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'react17-react19-'))
	chrome = spawn(chromePath, [
		'--headless=new',
		'--disable-gpu',
		`--user-data-dir=${profile}`,
		`http://127.0.0.1:${server.address().port}/`,
	], { stdio: 'ignore' })
	chrome.on('error', error => {
		console.error(`Cannot start Chrome: ${error.message}. Set its path in CHROME.`)
		finish(1)
	})
})

setTimeout(() => {
	console.error('The page did not answer in 30 seconds')
	finish(1)
}, 30000)
