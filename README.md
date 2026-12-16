# yfeng0206.github.io -- Developer Reference

> Not published. Jekyll on GitHub Pages excludes README.md.

Custom Jekyll theme (no external theme gem), built by GitHub Pages' native
Jekyll. Pushing to `main` publishes within about a minute.

## Working on this site

**Do not commit directly to `main`.** Branch, push, open a pull request:

```powershell
git switch -c change-description
# ...edit...
python tools\validate_site.py   # front matter, layouts, links, assets, nav
python tools\css_audit.py       # every class used in a layout has a rule
git add -A
git commit -F .git\COMMIT_MSG.txt
git push -u origin change-description
```

Merge the PR on GitHub. `backup-before-redesign` holds the pre-2026 site
(Minimal Mistakes, dark skin) and is pushed to GitHub; leave it alone.

### Checks before pushing

GitHub Actions runs the source checks, a full GitHub Pages Jekyll build, and
`tools/verify_built_site.py` on pull requests and pushes to main. The rendered
checker resolves local links, fragments, assets, and ARIA references in `_site/`.

- `tools\validate_site.py` must pass. It resolves every internal link, teaser
  and asset against real permalinks, confirms layouts and includes exist,
  checks the nav resolves, and checks each publication entry's required fields,
  teaser and internal links.
- `tools\css_audit.py` lists classes used in layouts with no CSS rule. `.prev`
  is expected: it is a marker on the post-nav link, styled via `.pn`.
- For visual changes, screenshot at real widths (1440, 1280, 520) before
  pushing. Do not judge layout from tall synthetic windows.
- Headless Chrome enforces a **minimum window width** of roughly 485px, so
  `--window-size=390` produces a cropped screenshot, not a reflowed one. It
  looks broken when it is not. Detect real overflow by comparing
  `document.documentElement.scrollWidth` to `clientWidth` inside the page.

## Structure

```
index.md                 Home: bio, links row, Experience, Full CV link
_pages/
  research.md            /research/  publications + active research
  projects.md            /projects/  projects, grouped, plus Writeups
  blog.md                /blog/  personal essays, newest first
  cv.md                  /cv/        rendered CV image linked to the PDF
  bookshelf.md           /bookshelf/ redirects home (archived feature)
  404.md
_research/               2 items, full entries with teasers
_projects/               6 items, compact rows, grouped by `group`
_posts/                  section: blog goes on /blog/, other writeups on /projects/
_layouts/oct.html        OCT project with the workshop photos and historical notes
_data/oct.yml            OCT strategy labels and published checkpoint results
_data/oct_masks.json     16x16 placement guides and proposed target groups (Fig. 1)
_data/
  navigation.yml         Home, Research, Project, Blog, CV
  work.yml               Experience timeline on the home page
  publications.yml       Papers on /research/, newest first
_layouts/                default, home, page, post, work, worklist,
                         researchindex, postlist
_includes/work-row.html  Shared listing row (full and compact variants)
assets/css/main.scss     Shared stylesheet
assets/css/oct.css       Standalone paper styling, loaded only on the OCT page
assets/js/oct.js         OCT comparison, result controls and video dialog
assets/resume/           CV print source (HTML) + generated PDF and PNG
tools/                   validate_site.py, css_audit.py, render_resume.py
                         (excluded from the build)
```

## Conventions

- **No em dashes.** Use hyphens or commas. Use `x` not the multiplication sign.
- **Two reading layers.** Each research/project item has a plain-English
  `summary` and a technical `deck`. Listings lead with `summary` and show
  `deck` underneath in muted text. Keep `summary` free of jargon.
- **Monochrome.** Colour comes only from images. Links and titles use the text
  colour with a grey underline. Do not reintroduce coloured links or badges.
- **Scale.** 17px body on a 42rem measure, roughly 72 characters per line.
- **Ordering** is by the `order` key in front matter; `group` drives the
  headings on /projects/.
- **Do not duplicate facts** across Home, Research and the CV. Home carries the
  bio and experience summary; Research carries the work; the CV PDF is the
  complete record.

## OCT project

Keep the paper, presentation, training log and paper figure at
`/research/ijepa-3d-oct/`. The former writing routes redirect into this page.
The interactive uses the cropped OCTDL scan embedded in the authors’
[illustration](https://github.com/yfeng0206/I-JEPA_3D_OCT/blob/347986ec29cd94727c330e324b17751d1f96a263/paper/genai4health2026/figures/fig_oct_target_selection.svg).
The original is Kulyabin et al., [OCTDL, Figure 1](https://arxiv.org/abs/2312.08255v3)
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), cropped, converted to
grayscale and downsampled to 256x256. The five policies are transcribed from the
[preprint’s Figure 1](https://arxiv.org/html/2611.17586v1#S0.F1). Each group uses
row-major patch IDs from 0 to 255. The two soft guides approximate the printed
yellow tint. Only the test AUC chart uses [Table 2](https://arxiv.org/html/2611.17586v1#S5.T2).
The page loads no checkpoint and makes no clinical predictions.

## Research status

Published research entries use `status: "Published"`. They retain their permanent
project URL and are linked from Publications, but are omitted from Active research.
Use `status: "Ongoing"` for current work without a public phase label.

## Publications

Each entry in `_data/publications.yml` needs `title`, `authors` (wrap Gary's name
in `**...**`), `venue`, `venue_short` (badge), `year`, `role`, `url`, `teaser`,
`teaser_alt`, and a plain-English `summary`. Use `doi` when there is one;
otherwise `link_label` names the main link (for example "OpenReview"). Optional
`links` adds extra links such as the project page or code, and `teaser_credit`
holds figure attribution. Add new papers to the CV HTML too and regenerate it.

## URLs

Every pre-rebuild URL is preserved with `jekyll-redirect-from`:
`/about/` -> `/`, `/writing/` -> `/projects/`, `/resume/` -> `/cv/`,
`/portfolio/` and `/publications/` -> `/research/`, each
`/portfolio/<item>/` -> its new page, and old `/research/<post>/` -> `/writing/<post>/`.
Post URLs are `/writing/<slug>/` and must not change.

## Contact email

Two places, then regenerate the CV:

1. `_config.yml` -> `author.email` (drives home links row, footer, CV page)
2. `assets/resume/gary-feng-resume.html` -> `.contact` block. Standalone print
   source, not processed by Liquid, so it cannot read the config value.

## CV

`assets/resume/gary-feng-resume.html` is the content source. Regenerate both
artifacts after editing, from any platform:

```sh
python -m pip install "reportlab==4.4.9" pymupdf
python tools/render_resume.py
```

The renderer reads the HTML content in document order and writes a selectable-text,
single-column PDF plus a 200 DPI PNG. PDF typography lives in the renderer; browser
preview styles live in the HTML. No browser installation is required. The renderer
refuses to overwrite the exports if the resume spills onto a second page.

After regenerating, inspect the PNG and check PDF text extraction and hyperlinks.
Keep the resume broad, support skill keywords with real work, and identify the
UPenn degree as incoming (starts 2027), not ongoing or completed.

`.gitignore` ignores `*.pdf` with an explicit negation for
`assets/resume/gary-feng-resume.pdf`. Keep that negation if the filename
changes, or the CV stops shipping.

## Images

- `assets/images/sel-*` are purpose-built 16:10 teasers.
- Publication teasers come from Figure 1 of each paper, with credits carried in
  `teaser_credit`: Unitree for the Science Robotics robot photos, and OCTDL
  (Kulyabin et al., CC BY 4.0) for the OCT scan in the NeurIPS workshop paper.
- Do not embed a PDF with `<object>`/`<iframe>`. Chrome's "download PDFs instead
  of opening them" setting renders nothing and does not fall through to the
  fallback, leaving an empty box. Use a rendered image, as `/cv/` does.

## Archived bookshelf

The Bookshelf is archived under `_archive/bookshelf/`, which is explicitly excluded
from the Jekyll build. Its books, personal notes, real covers, templates, script,
and styles are preserved there. `/bookshelf/` redirects home and has no navigation
entry. The archived covers and script are no longer published at their old paths.

See `_archive/bookshelf/README.md` for restoration instructions.
