# mahfuzsust.github.io

Personal site and engineering blog for [Mahfuzur Rahman](https://mahfuzsust.github.io/), built with [Hexo](https://hexo.io/) and the custom **`leedom`** theme in `themes/leedom/`.

Live URL: https://mahfuzsust.github.io

## Repository layout

| Branch / path | Purpose |
|---------------|---------|
| **`source`** | Site **source**: Markdown posts, pages, theme, Hexo config. Work here. |
| **`master`** | **Production**: generated static HTML. Updated by `hexo deploy`, not by hand. |
| `source/_posts/` | Blog posts |
| `source/_data/projects.json` | Projects page data |
| `themes/leedom/` | Site theme (layouts, CSS, JS) |
| `_config.yml` | Hexo site configuration |
| `public/` | Local build output (gitignored) |

Post URLs: `https://mahfuzsust.github.io/:year/:month/:day/:title/` (see `permalink` in `_config.yml`).

## Prerequisites

- **Node.js** 18+ (20 LTS recommended). This machine uses [mise](https://mise.jdx.dev/); install Node if needed:

  ```bash
  mise install node@20
  ```

- **Git** access to `git@github.com:mahfuzsust/mahfuzsust.github.io.git` (SSH key on GitHub).

Clone and install dependencies on the **`source`** branch:

```bash
git clone git@github.com:mahfuzsust/mahfuzsust.github.io.git
cd mahfuzsust.github.io
git checkout source
npm install
```

If you use mise for Node:

```bash
mise exec node@20 -- npm install
```

## Local preview

Build and serve at http://localhost:4000:

```bash
npm run server
```

With mise:

```bash
mise exec node@20 -- npm run server
```

Edit posts or theme files, then restart the server (or run `hexo generate` again) to refresh.

## Production build (without deploy)

Generate the static site into `public/`:

```bash
npm run build
```

Clean cached assets first if something looks stale:

```bash
npm run clean && npm run build
```

Check the output under `public/` (e.g. `public/index.html`, post folders under `public/YYYY/MM/DD/...`).

## Deploy to production

Deployment is configured in `_config.yml`:

```yaml
deploy:
  type: git
  repo: git@github.com:mahfuzsust/mahfuzsust.github.io.git
  branch: master
```

One command cleans, builds, and pushes **`public/`** to **`master`**:

```bash
npm run deploy
```

With mise:

```bash
mise exec node@20 -- npm run deploy
```

GitHub Pages serves **`master`** at the site URLs. Allow a minute or two for CDN cache to update.

### Recommended workflow

1. Confirm you are on **`source`** and changes are committed (or at least saved).
2. Preview locally (`npm run server`) and run `npm run build` with no errors.
3. Run `npm run deploy`.
4. Commit and push **source** branch changes to GitHub (deploy only updates **master**):

   ```bash
   git add -A
   git commit -m "Describe your content or theme change"
   git push origin source
   ```

Do not commit `public/` or `node_modules/` (they are gitignored).

## Common updates

### New or edited blog post

```bash
hexo new post "My Post Title"
```

Or add/edit a file in `source/_posts/`. Front matter example:

```yaml
---
title: My Post Title
date: 2025-06-01 10:00:00
tags:
  - go
categories:
  - System design
featured: true   # optional; shows in homepage “Featured writing”
---
```

Set **`date`** explicitly so permalinks and sort order are predictable. Slug comes from the filename (`new_post_name` in `_config.yml`).

For code samples, use **fenced markdown blocks** with a language tag (` ```java `, ` ```bash `, ` ```javascript `, etc.). Do not use Hexo `{% codeblock %}` tags. Mermaid diagrams use a ` ```mermaid ` fence.

### Projects page

Edit `source/_data/projects.json` (name, url, tagline, problem, stack, decisions, status).

### About / static pages

- About: `source/about/index.md`
- Writing index (layout only): `source/writing/index.md`
- Projects index (layout only): `source/projects/index.md`

### Theme and site metadata

- Global copy and nav: `themes/leedom/_config.yml`
- Layouts and styles: `themes/leedom/layout/`, `themes/leedom/source/css/`
- Site title, URL, plugins: root `_config.yml`

After theme or `_config.yml` changes, run `npm run clean && npm run build` before deploy.

## Troubleshooting

| Issue | What to try |
|-------|-------------|
| Build errors | `npm run clean && npm run build`; check Node version (`node -v`). |
| `hexo deploy` fails | Verify SSH: `ssh -T git@github.com`. Ensure deploy `branch` is `master`. |
| Old content on live site | Hard refresh; wait for GitHub Pages build (Actions/Settings if enabled). |
| Wrong permalink | Post needs `date:` in front matter; filename affects slug. |

## Scripts reference

| Command | Action |
|---------|--------|
| `npm run build` | `hexo generate` → `public/` |
| `npm run clean` | Remove generated cache and `public/` |
| `npm run server` | Clean, generate, local server |
| `npm run deploy` | Clean, generate, push to **`master`** |

For more on Hexo: [documentation](https://hexo.io/docs/).