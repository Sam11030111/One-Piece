# Copilot Instructions

## Project and commands

- This is a React 18 single-page app built with Vite 5 and Tailwind CSS 3. Dependencies are npm-managed through `package.json` and `package-lock.json`.
- Install dependencies with `npm install`.
- Start the local Vite development server with `npm run dev`.
- Create a production build with `npm run build`. Output is written to `dist/`.
- Preview the production build locally with `npm run preview`.
- Run the repository-wide ESLint check with `npm run lint`.
- There is currently no test script or test framework configured, so there is no single-test command.
- To lint one source file: `npx eslint src/path/to/file.jsx --ext js,jsx --report-unused-disable-directives --max-warnings 0`.

The current baseline does not pass `npm run lint`: `Card.jsx` needs declared React prop validation, and `tailwind.config.js` is reported as missing `module` in the browser-oriented ESLint environment.

## Architecture

- `src/main.jsx` mounts `App` into `index.html` and wraps it in `React.StrictMode`.
- `src/App.jsx` owns the application state. It fetches the anime catalog once in `useEffect` from `https://shikimori.one/api/animes?limit=50&order=popularity`, stores the returned array in `animes`, and renders one `Card` per entry.
- `src/components/` contains presentational React components:
  - `Header` renders the page heading and hero artwork.
  - `Card` formats one Shikimori anime object, including cover, title, kind, episode count, and score.
  - `Footer` renders the footer and social artwork.
- Static SVG and PNG assets are in `public/` and are referenced with root-relative or `./` paths. Vite serves these directly; no asset import pipeline is used for the current components.
- `src/index.css` contains Tailwind directives and global body/custom gradient styles. `src/App.css` is also imported by `App.jsx`; keep component layout styling in Tailwind utility classes unless there is a shared custom style.
- `vite.config.js` enables the React plugin. `tailwind.config.js` scans `index.html` and `src/**/*.{js,ts,jsx,tsx}`. PostCSS loads Tailwind and Autoprefixer through `postcss.config.cjs`.
- The project package is ESM (`"type": "module"`), while Node configuration files use `.cjs` as appropriate for CommonJS.

## Repository conventions

- Source components use JSX function components and ES modules.
- Favor the existing flat composition: `App` coordinates remote data and composes `Header`, the card grid, and `Footer`.
- `Card` uses the Shikimori API shape directly. Image URLs are constructed as `https://shikimori.one${anime.image.original}`; episode display falls back from `episodes` to `episodes_aired`.
- Existing UI primitives are Tailwind utility classes plus a small number of shared custom classes in `src/index.css`, such as `red-gradient`.
- Preserve the dark visual palette and the responsive Tailwind breakpoints already used in `App`, `Header`, and `Card`.
- ESLint is configured for browser ES2020 code, React 18 JSX, React Hooks, and React Refresh. React prop types are enforced; component props should be declared or otherwise validated when code changes touch components.
- Public static assets should remain in `public/`; source-only imports and colocated assets should use `src/assets/` or an existing source pattern.
