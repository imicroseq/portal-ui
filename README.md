# Maintenance site export

This branch, `export-maintenance-site`, builds the static site that Netlify serves from [imicroseq/maintenance-page](https://github.com/imicroseq/maintenance-page) while the portal is down.
It is the portal at a production release with every feature that needs a backend switched off.
The current version is based on release `2.0.0`.

## Bring it up to a new production release

1. Merge the new release tag into this branch, or reapply this branch's changes onto the tag, and resolve conflicts.
2. Check every page and component the release added or changed, and apply the same pattern:
   - switched-off pages (explorer, visualization, releases, login, logged-in, submission, studies, user) render `Error404` from `#components/pages/404` instead of their content;
   - links and buttons leading to a switched-off page stay visible but are greyed and unclickable, with `pointer-events: none;` and `color: ${theme.colors.grey_5};` (buttons get `grey_5` as their background and border colour instead);
   - live data widgets that fetch from a backend, such as the hero `ReleaseData` counts, are removed;
   - the token read and the redirect to `/login` in `pages/_app.tsx` stay commented out, so no page checks a session;
   - `pages/404.tsx` stays: it makes `404.html` show the 404 page for every path the export has no file for. Next forbids `getInitialProps` on it, so keep the guard in `_app.getInitialProps` that skips it when a page has none.
3. Search the pages that stay available for anything calling a backend (`fetch`, `axios`, the `use*Data` hooks) and remove it.

## Build

- Use Node 26 and run `npm ci`.
- Next 12 still reads `buffer.SlowBuffer`, which Node 26 no longer provides. `build.mjs` gives it a stand-in through `NODE_OPTIONS`, so the build works without changing any dependency.
- Production's public settings are in the portal-ui Helm values in the iMicroSeq infrastructure repository, at `envs/prod/imicroseq-prod/stateless/helm/portal-ui/values.yaml`.
- From a clone of `maintenance-page`, run its `build.mjs` with this checkout and that values file:

  ```
  node build.mjs <path to this portal-ui checkout> <path to values.yaml>
  ```

  It runs `next build` and then `next export` with every `NEXT_PUBLIC_*` value from the Helm values, except the Google Analytics ID and the two banner settings, which it always leaves out. Any other `NEXT_PUBLIC_*` variable set in your environment overrides the Helm value. The export lands in this checkout's `out/` folder.

## Banners

The export carries no dynamic banners. They are set at deploy time, from Netlify's environment variables, by `set-banners.mjs` in `maintenance-page`:

- `NEXT_PUBLIC_SYSTEM_ALERTS`: every page except `/virusseq`;
- `NEXT_PUBLIC_VIRUSSEQ_SYSTEM_ALERTS`: `/virusseq` only, shown above the fixed VirusSeq transition banner.

Each is a JSON list in the usual system alerts format, and unset means no banner. Changing one takes a new deploy ("Trigger deploy" in Netlify), not a rebuild. The `maintenance-page` README has the steps and an example value. The transition banner on `/virusseq` is hard-coded in `components/pages/virusseq/PageLayout.tsx`, as in production, so keep it when updating to a new release.

## Check it locally

1. Serve `out/`, for example with `npx http-server out -p 8089`, and open http://localhost:8089.
2. Confirm that the available pages (home, about the analysis tools, acknowledgements, FAQs, policies, team, `/virusseq`) look as they do in production, with no dynamic banners, and `/virusseq` with only its transition banner. To check banners, run `maintenance-page`'s `set-banners.mjs` with the two variables set on a copy of `out/`.
3. Confirm that each switched-off page shows "404: Page not found", and that clicking a greyed link does nothing.
4. In the browser's network tab, confirm that no request goes to any host other than the local server and Google Fonts.
5. Run `grep -r "G-[A-Z0-9]\{6,\}" out` and confirm it finds nothing.

`http-server` redirects paths that match a folder (such as `/explorer`) instead of serving `404.html` as Netlify does, so check those paths on a Netlify deploy preview or after deploying.

## Publish

1. In a clone of `maintenance-page`, replace everything except `README.md`, `.gitignore`, `build.mjs`, `set-banners.mjs` and `netlify.toml` with the contents of `out/`.
2. Update that README's record of the source release.
3. Merge to its `main` branch. Netlify deploys `main`.

---

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.js`. The page auto-updates as you edit the file.

### Development Authentication Setup

Whenever working on auth-reliant features (e.g. submissions dashboard) your local dev environment will need the following:

1. Self-signed certificate to proxy the host

- Install `mkcert` using homebrew, choco or equivalent package manager
- Run `mkcert -install` (you may need to restart your browser after this)
- Generate a certificate for dev domain:

  `mkcert local.dev.virusseq-dataportal.ca`

2. Setup SSL proxy

- Add the following entry to your system hosts file (e.g. /etc/hosts):

  `127.0.0.1 localhost.dev.virusseq-dataportal.ca`

- Start the server:
  `npm run dev:submission`
  (This will use the generated certificates.)

## Feature flags

This is a simplified list of the available functionalities in this app,

| Variable Name                   | Default | Description                                                         |
| ------------------------------- | ------- | ------------------------------------------------------------------- |
| NEXT_PUBLIC_ENABLE_DOWNLOADS    | false   | Enables downloading data at "Exploration" and "Data Releases" pages |
| NEXT_PUBLIC_ENABLE_LOGIN        | false   | Allows submitters to login                                          |
| NEXT_PUBLIC_ENABLE_REGISTRATION | false   | Allows new submitters to register                                   |
