import { createRoot } from 'react-dom/client'
import { Screen } from './Screen'

// The host passes an empty container and does not need to know which React runs inside.
export function mount(container) {
	const root = createRoot(container)
	root.render(<Screen />)
	return () => root.unmount()
}
