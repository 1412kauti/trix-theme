# Kauti's Trix

> A Ghost theme that looks like a workbench after a weekend of bad decisions.

**Workshop garage maximalist** — crooked, taped, blueprinted, unapologetic.

## Requirements

- Ghost 5.0 or newer (developed against Ghost 6.x)
- Node 18+ (only if building from source)

## Install

1. Get trix-theme-<version>.zip from the Releases page (or dist/).
2. Ghost Admin -> Settings -> Design -> Change theme -> Upload theme.
3. Activate.

## Build from source

```bash
npm install
npx gulp build   # minify CSS/JS into assets/built
npx gulp zip     # build + package dist/trix-theme-<version>.zip
npx gulp dev     # build + watch
```

assets/built/ is committed so the theme works without a build step. Re-run gulp build after editing assets/css or assets/js.

## Configuration

Content and colors are editable from Ghost Admin -> Settings -> Design -> Theme settings. No template edits are required to rebrand.

| Setting group | What it controls |
|---|---|
| Homepage | Hero headline / subhead / badge / sketch label, section titles, about strip (initials, sticker, heading, text, annotation), show-hide carousel and about strip |
| Call to action | Donate URL + label, Subscribe label |
| Footer | Footer blurb, footer stamp |
| Newsletter | Newsletter heading + text |
| Archive | Archive title + subtitle |
| 404 | Error label, text, button |
| Colors | Accent + secondary colors (drive the primary and secondary palettes) |
| Features | Custom cursor on/off, carousel autoplay interval (ms) |

Everything else (title, description, logo, navigation, social links, tags, pages) comes from your Ghost settings. The footer builds its link columns from your published pages and tags, so links do not break when pages change.

## Search

The header search button uses Ghost's native search (data-ghost-search), so it works out of the box on Ghost 5+.

## Structure

```
.
  default.hbs / index.hbs / post.hbs / page.hbs / tag.hbs / author.hbs / error-404.hbs
  gulpfile.js
  package.json
  assets/
    css/   theme.css, fonts.css   (source)
    js/    theme.js              (source)
    built/ theme.css, fonts.css, theme.js  (minified runtime assets, committed)
    fonts/ 13 x .woff2
  partials/  header, hero, footer, tag-carousel, manga-panel, post-card, newsletter,
             toc-sidebar, author-card, related-posts, about-strip
  design/ + screenshots/  (docs, excluded from the shipped zip)
```

## Releasing

See [RELEASING.md](RELEASING.md) for the full build, release, and deploy workflow.

## License

MIT.
