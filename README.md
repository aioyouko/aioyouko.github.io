# Heyang Chen — personal homepage and group website preview

This working copy preserves the personal homepage and the Kanatzidis Group website preview for feedback.

- Personal homepage: https://aioyouko.github.io/#home
- Group demo: https://aioyouko.github.io/kanatzidis-demo/
- The group demo entry link is in the homepage "Side project" panel.

## Source of truth and branch scope

- The homepage and articles are built on **`demo`** (see "Homepage and articles"). Make other shared changes, such as the group website preview, on **`main` first**, then merge `main` into `demo`.
- GitHub Pages publishes from **`demo`, `/` (root)**. After validating and committing shared changes on `main`, explicitly **merge `main` into `demo`** and push `demo`. This synchronization does not happen automatically.
- ExtractBench is maintained separately on `demo`. Keep its directory, navigation link, and homepage card on `demo`; they are intentionally absent from `main`.
- **Do not merge the entire `demo` branch back into `main`.** Keep `main` independent of ExtractBench. Resolve any `main` → `demo` conflicts by retaining the shared homepage updates and the existing ExtractBench additions.
- The shared group preview (`demo-source/` and `kanatzidis-demo/`) was verified against `origin/demo` at `9fbdbc1` on 2026-11-09 before establishing this workflow.

## Publishing

Commits to `main` alone do not update the live website while Pages uses `demo`. After committing and validating changes on `main`, run the following with a clean working tree:

```sh
git switch main
git pull --ff-only origin main
git push origin main
git fetch origin
git switch demo # first local checkout: git switch --track origin/demo
git pull --ff-only origin demo
git merge main
# Resolve any conflicts and verify the homepage and ExtractBench before pushing.
git push origin demo
git switch main
```

If a merge conflicts, resolve and commit it before continuing. Preserve the ExtractBench directory, navigation link, and homepage card on `demo`. Keep the Pages source branch unchanged unless explicitly requested.

## Homepage and articles

`blog/` lists 16 articles in four sections, each with an overview page: Research Notes (`research-notes/`, two articles of its own and three listed from other sections), Database Construction with MLLMs (`figures-to-data/`, four), Agent TE Workspace (`agent-workspace/`, four) and Thermoelectric Materials (`plastic-te/`, six). The folder names are older than the section names and stay as they are, so published links keep working. Edit the sources in `site-source/` and then run the build.

```sh
python3 site-source/build.py                 # writes index.html, the blog page, the overview pages and the articles
python3 site-source/build.py --out /tmp/site # preview that opens from a folder
```

- `site-source/site.json` defines sections, overview text, article titles, summaries, order and images. `short` is the section name on the homepage, in the blog index and in breadcrumbs when `name` is a longer title. An article that moved to another section keeps its published address in `path`. `swap` replaces a section cut from the report with a short file in `site-source/bodies/`; the Chinese body holds its own version. `{"ref": "<slug>"}` in a group lists an article of another section there too, without a second page. Set `home_img` for a separate homepage thumbnail. An `alt` description also enables the cover beside the title on the article or overview page. All four sections use theme-aware SVGs in `assets/flat/covers/`, `assets/flat/diagrams/` and `assets/flat/studies/`. On study pages, `data-te-figure` and `data-figure-alt` refer to the original paper figure in `assets/research/`, while the thumbnail and its alt text describe the illustrated summary.
- A merged article's `sections` list supplies the jump links under its title. Each `id` must exist in the body. Use `old_slug` (one name or a list) to send a former article URL to that section and preserve existing bookmarks.
- `site-source/home.html`: homepage, About and Contact.
- `site-source/bodies/<slug>.html`: text of the Research Notes, Agent TE Workspace and Thermoelectric Materials articles.
- `"wrap": "bench"` in `site.json` marks a Database Construction with MLLMs article that has its own text in `bodies/<slug>.html` and uses the TE-PlotBench look and chart helpers. Its `css` and `js` lists name extra files. `where-mllms-struggle-with-scientific-plots` uses `assets/reading-article.css`, `assets/reading-article.js` and the points in `assets/reading-article-data.js`.
- The other TE-PlotBench articles, `assets/bench.css` and `assets/bench.js` are cut from `extractbench/index.html`. Edit that report, then build.
- The build also extracts the report’s Catppuccin Latte and Macchiato colours into `assets/workspace-colors.css`. Style Agent TE Workspace code blocks in `assets/workspace.css` and use `dark_img` in `site.json` for an optional dark thumbnail.
- `assets/blog.css`: homepage, overview pages and the frame around each article. Change `V` in `build.py` after editing CSS or JavaScript.

The homepage and the blog page list the sections one below the other. Each article shows its `keywords` after the title. The names are in `keywords` at the top of both `site.json` files. The first keyword says where the article comes from: `original-research`, `reading-note`, `software` or `explainer`. The others name its topics. `blog/#keyword-<id>` shows only the articles with that keyword. `"pinned": true` puts an article first in every section that lists it.

To add an article, such as a new research note, write `bodies/<slug>.html` and `zh/bodies/<slug>.html`, add its entry to `site.json` and `zh/site.json`, and build. Old addresses such as `/#plastic-te` redirect to the new pages. Because the homepage includes TE-PlotBench, the articles live on `demo`; do not merge an older homepage from `main` over them.

### English and Simplified Chinese

The same build also writes the Chinese homepage and blog under `zh/`. Open `zh/blog/index.html` in the folder preview. Links to the standalone report, Curve Explorer and group preview use the live site in folder previews.

- Edit `site-source/zh/home.html`, `site-source/zh/site.json` and `site-source/zh/bodies/<slug>.html` for Chinese copy. Slugs, article order within a series, images and section IDs come from the English sources. The order of the series in the Chinese JSON controls the Chinese index.
- The Chinese TE-PlotBench articles use translated body fragments. Keep them in sync with the report. The build applies `zh/bench.json` and `zh/bench-details.json` to the two chart scripts, and `zh/traces.json` to the author's replay annotations. If a source label changes, update its entry before rebuilding. Preserve original prompts, quotes, answer files and data.
- Run `python3 tests/blog_locales.py` to check both languages, links and article anchors in a temporary preview.

## Updating the group demo

`demo-source/` contains the editable Next.js source. `kanatzidis-demo/` contains the generated static website used by GitHub Pages. Do not edit generated files directly.

With Node.js 22.13 or later:

```sh
git switch main
cd demo-source
npm ci
npm run build
cd ..
git add demo-source kanatzidis-demo
git commit -m "Update group website preview"
```

Then follow the publishing workflow above to push `main`, merge it into `demo`, and push `demo`.

The build exports every research and person page, uses `/kanatzidis-demo` as its URL prefix, and copies the export into the published folder. Publication search, year filtering and pagination run in the browser; no application server is required. The root `.nojekyll` file allows the `_next` assets to be served.

The preview is labeled for feedback and requests that search engines do not index it. Image and publication source links are retained on the relevant pages. Keep private lab files, credentials and unpublished research out of this public repository.

## TE-PlotBench (formerly ExtractBench)

- Project page: https://aioyouko.github.io/extractbench/
- Full curve explorer: https://aioyouko.github.io/extractbench/explorer/
- Project page source: `extractbench/index.html` (self-contained) with figures in `extractbench/figures/`; rebuilt 2026-12-30.
- Scores: 2026-12-17 export; public explorer data: 2026-12-26 release.
- 69 main configurations (84 with the extra settings), 114 question slots each.
- Scientific summaries and curves are taken from the archived-response export; no new benchmark requests were made.
- Curves load by dataset. Each dataset ZIP contains curves, Gold, metrics, and stability CSVs.
- `extractbench/explorer/data/release.json` records source and public-data SHA-256 checksums. Original API responses and operational source paths stay in the research archive.
- Publish updates to `demo`, the existing GitHub Pages source branch.

Dark mode uses the Catppuccin Macchiato palette on every page: page `#24273a`, cards `#1e2030`, plot areas `#181926`, controls `#363a4f`, text `#cad3f5`.
