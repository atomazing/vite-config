import './screen.css'
import { useState, version } from 'react'

export function Screen() {
	const [count, setCount] = useState(0)

	return (
		<section className="remote-screen">
			<h2>Remote: React {version}</h2>
			<button id="remote" onClick={() => setCount(count + 1)}>remote: {count}</button>
		</section>
	)
}
