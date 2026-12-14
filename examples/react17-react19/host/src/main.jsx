import { useEffect, useRef, useState, version } from 'react'
import { render } from 'react-dom'

function App() {
	const container = useRef(null)
	const [error, setError] = useState('')
	const [count, setCount] = useState(0)

	useEffect(() => {
		let unmount
		let closed = false
		import('remote/mount')
			.then(remote => {
				if (!closed) unmount = remote.mount(container.current)
			})
			.catch(reason => setError(String(reason)))
		return () => {
			closed = true
			unmount?.()
		}
	}, [])

	return (
		<main>
			<h1>Host: React {version}</h1>
			<button id="host" onClick={() => setCount(count + 1)}>host: {count}</button>
			<div ref={container} />
			{error && <p id="error">{error}</p>}
		</main>
	)
}

render(<App />, document.getElementById('root'))
