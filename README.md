# Lightheart component library

[Browse the live gallery](https://lightheart-technology.github.io/components-docs/)

Interactive React previews, React and Svelte examples, and a directory of published Lightheart packages. All packages are sourced from public npm releases. Examples use synthetic records.

## Development

Use Node.js 22 and run the following commands.

```sh
npm ci --ignore-scripts
npm run dev
```

## Verification and release

```sh
npm run build
npx playwright install chromium --only-shell
npm test
npm run preview
```

Tests exercise the production build at a nested Pages URL. The workflow verifies pull requests and publishes only successful main builds to the GitHub Pages environment. Configure Pages to use GitHub Actions. Only `dist/` is deployed. Revert a change on main to rebuild a previous version.

For a new public version, check the npm release, update the exact dependencies and lockfile, align the versions in `src/main.jsx` and `src/packages.json`, then verify the examples against the published API. Keep the catalogue limited to public packages. The build generates third-party licence notices in `dist/notices.txt`.

Run `npm run offline` to generate a self-contained gallery at `offline/Lightheart.html` for local review.
