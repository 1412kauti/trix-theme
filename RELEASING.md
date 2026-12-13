# Releasing & Deploying

How to build, release, and deploy the **Kauti's Trix** Ghost theme.

## Prerequisites

- Node.js 18+ and npm
- Git access to `github.com:1412kauti/trix-theme`
- [GitHub CLI](https://cli.github.com/) (`gh`) to create releases — install with `winget install --id GitHub.cli`
- Ghost 5.0+ (target: Ghost 6.x)
- For live deploys: access to the Ghost theme folder (the `ZimaOS-HD` SMB share exposes it at `AppData\big-bear-ghost\content\themes\trix-theme`, mounted as `W:\`/`Z:\`), or Ghost Admin access

## Build commands

```bash
npm install        # install dev deps (gulp, gscan, ...)
npx gulp build     # minify CSS/JS into assets/built/ (committed)
npx gulp zip       # build + package dist/trix-theme-<version>.zip
npx gulp dev       # build + watch
npx gscan .        # validate against Ghost rules (expect 0 errors)
```

`assets/built/` is committed so the theme works without a build step; re-run `npx gulp build` after editing `assets/css` or `assets/js`.

### What `gulp zip` includes and excludes

The production zip contains only runtime files. Excluded globs (see `bundle()` in `gulpfile.js`): `node_modules/`, `dist/`, `design/`, `screenshots/`, `*.zip`, `.git/`, `.github/`, `.vscode/`, `.idea/`, `.gitignore`, `.gitattributes`, `.editorconfig`, `AGENTS.md`, `gulpfile.js`, `yarn.lock`, `package-lock.json`.

## Release steps

1. Bump `version` in `package.json`.
2. `npx gulp zip`, then sanity-check the archive:
   ```bash
   unzip -l dist/trix-theme-<version>.zip
   ```
3. `npx gscan .` — must pass with zero errors.
4. Commit and push:
   ```bash
   git add -A
   git commit -m "Release v<version>"
   git push origin main
   ```
5. Tag and push the tag:
   ```bash
   git tag -a v<version> -m "trix-theme v<version>"
   git push origin v<version>
   ```
6. Create the GitHub release with the zip attached:
   ```bash
   gh release create v<version> "dist/trix-theme-<version>.zip" \
     --repo 1412kauti/trix-theme --title "v<version>" --notes "<summary>"
   ```
   To refresh an existing release's asset instead:
   ```bash
   gh release upload v<version> "dist/trix-theme-<version>.zip" \
     --clobber --repo 1412kauti/trix-theme
   ```
   `gh` reads the token from the `GH_TOKEN` environment variable, so no interactive login is needed:
   ```powershell
   $env:GH_TOKEN = Read-Host -Prompt "GitHub token"
   ```

## Deploy to the live Ghost instance

**Option A — Ghost Admin (simplest).** Ghost Admin -> Settings -> Design -> Change theme -> Upload theme -> select `dist/trix-theme-<version>.zip` -> Activate.

**Option B — file copy (this server, via the `ZimaOS-HD` SMB share).** The live theme is at
`\\10.147.15.1\ZimaOS-HD\AppData\big-bear-ghost\content\themes\trix-theme` (drives `W:\`/`Z:\`).

Copy the changed files over the live folder, for example:

```powershell
$live = "W:\AppData\big-bear-ghost\content\themes\trix-theme"
Copy-Item ".\assets\css\theme.css"     "$live\assets\css\theme.css"     -Force
Copy-Item ".\assets\built\theme.css"   "$live\assets\built\theme.css"   -Force
```

Ghost serves theme assets (CSS/JS/fonts) straight from disk and refreshes the `?v=` asset hash automatically, so **no restart is needed for CSS/JS changes**. Template (`.hbs`) changes require a Ghost restart (or a theme re-activate) to clear the compiled-template cache.

## Verify a deploy

- Homepage: pagination renders as themed buttons ("Older Posts ->" / "Newer Posts <-"), not a blue underlined link.
- Post page: in-content links use the theme blue; TOC, author card, and related posts render.
- No unrendered `{{ }}` and no literal `undefined` anywhere in the HTML.
- Confirm the served stylesheet carries the expected rules:

```powershell
$page = (Invoke-WebRequest -UseBasicParsing "http://<host>:2368/").Content
[regex]::Match($page, '/assets/built/theme\.css[^"]*').Value   # e.g. ?v=H_s62EG-rGCD4UXA
(Invoke-WebRequest -UseBasicParsing "http://<host>:2368/assets/built/theme.css").Content -match '\.pagination'
```

## Tag index route

`tags.hbs` renders a tag index (all tags with post counts). Ghost has no built-in tag index, so add a route in `content/settings/routes.yaml`:

```yaml
routes:
  /tags/:
    template: tags
  /tag/:
    template: tags
```

Restart Ghost after editing `routes.yaml` (it is read at boot), then `/tags/` and `/tag/` list every tag. Tag pages themselves live at `/tag/{slug}/`.
