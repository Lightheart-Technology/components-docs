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

Tests exercise the production build at a nested Pages URL. Only `dist/` is deployed.
The build generates licence notices in `dist/notices.txt`. Run `npm run offline` to
create a self-contained gallery at `offline/Lightheart.html`.

## Example compatibility

UI 0.1.1 predates the examples export. For that version only, the build uses a
frozen copy of the compiled public examples with the adapter import pointed at
the installed package. Keep this snapshot unchanged. Every later version must
provide its own examples. The build selects exactly one source and fails if
the release entry is missing. Remove the snapshot once 0.1.1 support ends.

## Automatic releases

[Component library workflow](https://github.com/Lightheart-Technology/components-docs/actions/workflows/pages.yml)
checks public npm at minutes 07, 22, 37 and 52 of each hour (UTC). After a stable
release appears under `latest`, the next successful check refreshes the gallery.
Registry propagation and runner queues can delay it. For an immediate check, run
the workflow on main. Select **force** to rebuild an unchanged gallery.
Pushes to main always rebuild. Pull requests test the committed snapshot only.

1. The anonymous public organisation index supplies candidates. Known package names
   are checked directly even if indexing lags. A new entry must be an MIT
   `@lightheart/*` package with a matching public release repository, package directory
   and npm tarball. The directory uses only the released name, version and description.
   Preview builds, unpublished workspaces and unrelated packages stay out.
2. Only `ui` and `revisions` are installed for demos. The sync pins exact versions,
   refreshes the lockfile with scripts disabled and checks npm SHA-512 integrity.
   React and Svelte entry points supply the gallery inventory. The optional
   `@lightheart/ui/examples` entry supplies the previews, controls, descriptions,
   tips and both frameworks' usage snippets. Author each example with its component
   in the UI workspace and publish a stable release. The site needs no per-component
   mapping. React runs the interactive demo. Svelte gets copyable snippets.
   Exports without an example appear as import references in **More**.
   Unknown targets, duplicate names or malformed controls fail verification.
3. An unchanged scheduled check stops before browser setup. Changes must build and
   pass registry, export and browser tests before deployment. An isolated job then
   reproduces the tested digest and commits only `src/packages.json`, `package.json`
   and `package-lock.json` with the repository token. A concurrent change can
   abort that commit. The next sync compares again. No cross-repository token is used.

For local reproduction, run `npm run sync` before the clean install, build and test
commands above. Review changes with `git diff`. A registry failure, downgrade,
incompatible adapter or failed test leaves the previous site in place. Check the
failed step, fix the release or gallery, then run the workflow again. For an
intentional rollback, pause the schedule and explicitly review the version guard
and pins before deploying. Do not copy private builds or credentials into this repo.

GitHub can [disable scheduled workflows after 60 days of public repository inactivity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).
If the schedule is disabled, re-enable the workflow under Actions and run a check.
