# React 17 host with a React 19 remote

Shows how an old React 17 app can embed a new screen written with React 19. The host passes an empty container to
`mount(container)`, and the remote renders itself there with its own React.

## Run

From the repository root, one command installs both apps and starts them (needs Node.js 20.19+ and pnpm):

```bash
pnpm example:react17
```

Open `http://localhost:3000`. The remote alone is at `http://localhost:3001`.

The same by hand:

```bash
pnpm --dir examples/react17-react19/remote install
pnpm --dir examples/react17-react19/host install
```

Development, in two terminals:

```bash
pnpm --dir examples/react17-react19/remote dev
pnpm --dir examples/react17-react19/host dev
```

Check the built apps (needs Node.js 20.11+ and Chrome; set `CHROME` if it is installed elsewhere):

```bash
node examples/react17-react19/check.mjs
```

The script builds both apps, serves them from one local address and clicks the buttons in both.

## How it works

1. `remote` exposes `./mount`. It creates a React 19 root in the container and returns a function that unmounts it.
2. `host` imports `remote/mount`, calls it after the first render and unmounts the remote on cleanup.
3. React is not listed in `shared`, so each app loads its own copy. The host uses `ReactDOM.render`, which React 19
   removed, and the remote uses `createRoot`, which React 17 does not have.

## Good to know

- **`base` is required for the built remote.** It is served from `/remote/`. Run the check with `NO_BASE=1` to see the
  failure: the browser asks for the remote's CSS in the site root and gets 404.
- **Edits to `Screen.jsx` do not show up inside the host in development.** Open the remote on port 3001 to see them at
  once, or reload the host page.
- **Styles are not isolated.** CSS from the remote applies to the whole page, so keep its selectors specific.
- **Two copies of React are loaded.** If both apps can use the same version, share it through `shared` instead.
