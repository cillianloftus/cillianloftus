# cillianloftus.com

Personal site for Cillian Loftus: architecture portfolio, writing, and CV.
Replaces an older static HTML site. Also serves as a portfolio piece for
web development work, so code quality, semantics, and performance matter
as much as the visual result.

## Stack

- **Astro**: static output, no SSR. Zero JS by default; a React island
  would only be justified where interactivity is genuinely required in a
  way plain JS can't handle well. Nothing on the site has met that bar so
  far: the filter, the masonry layout, and the Lightbox are all plain
  vanilla JS/TS in `<script>` tags, same pattern each time.
- **TypeScript**: used in `src/lib/` and anywhere touching Sanity data.
  Plain JS is acceptable in markup-heavy `.astro` frontmatter.
- **Sanity**: headless CMS. Content is fetched at build time via GROQ.
  Studio is a separate deployment.
- **CSS**: plain modern CSS. Scoped `<style>` blocks per component,
  global tokens in `src/styles/global.css`. No Tailwind, no CSS-in-JS.
- **Cloudflare Workers (static assets)**: hosting for both site and
  studio, deployed via `wrangler deploy` from each project's own folder,
  not Cloudflare Pages. See "Deploying" below. Domain registered at
  Hostinger, nameservers on Cloudflare. The site is pure static assets
  except `site/worker/index.ts`, a small Worker that only runs in front of
  `/private/*`. See "Protected pages" below.
- **Python**: used only for local image processing scripts (PyMuPDF).
  Not part of the site build.

## Repo layout

```
site/                        → cillianloftus.com
  src/
    pages/                   file-based routing
    layouts/                 Base.astro
    components/              .astro, including Lightbox.astro (plain JS,
                             no React, see Key Features)
    lib/                     sanity.ts, types.ts, seo.ts, chapbook.ts
    styles/global.css
  public/
  worker/                    index.ts: the one Worker script on the site,
                             gates /private/* only (see Key Features)
studio/                      → studio.cillianloftus.com
  schemas/
  sanity.config.ts
scripts/
  pdf_to_png.py              PDF sheet → PNG conversion, long edge capped at
                             5000px by default (settled)
```

## Content model

### `project`
- title, location, role
- **date**: required, used to sort drawings/projects chronologically, and
  as the displayed year (`date.slice(0, 4)`), no separate `year` field.
  Exact day doesn't matter, only the month/year.
- **type**: optional, multi-select: adaptive-reuse, conservation, healthcare,
  residential, public-space, educational, culture, infrastructure,
  commercial, industrial, mixed-use, ordered roughly most- to
  least-distinctive to Cillian's own body of work, not alphabetically. A
  project can be more than one, e.g. both residential and public space.
- description (rich text)
- drawings: array of `projectDrawing` objects
- private (boolean): routes to `/private/[slug]`, excluded from public lists
- featured (boolean): surfaces on home page

### `projectDrawing` (object, nested in project)
- image, caption, alt
- **projection**: required, multi-select: plan, section, elevation,
  axonometric, perspective, detail
- **medium**: optional, multi-select: sketch, hand-drawing, cad, render,
  model-photo, photography, collage. `photography` is for straight
  documentary/existing-condition shots (a site survey, a stitched existing
  elevation), distinct from `model-photo`, which is specifically a photo
  of a physical study model.
- **size**: normal (1 column) | large (2 columns) | full (however many
  columns the current breakpoint shows, so it's always full-width). "Full"
  isn't a fixed span: at the 2-column breakpoint it converges with
  "large" (both span 2); at 1 column everything converges to 1.

Two independent axes (projection, medium). A section perspective is both a
section and a perspective; a plan sketch is a plan with sketch medium. Do
not merge these into a single list. Store slugs as values, display human
labels.

### `drawing` (document, standalone)
Same fields as `projectDrawing` (image, caption, alt, projection, medium,
size), plus its own **date**, required, since it has no parent project
to inherit one from. For drawings that aren't part of any studio project;
the `/drawings` index merges these with project drawings. No project link
in their caption, since there's no project to link to, unless
**relatedWriting** is set (optional, a reference to a `writing` document):
a standalone drawing made for a piece of writing credits back to it in its
`/drawings` caption instead, the same way a project drawing credits its
project, just via `/writing/[slug]` rather than `/portfolio/[slug]`.

Unlike `projectDrawing`, **projection** is optional here, not required: a
standalone drawing isn't always an architectural representation at all (a
map, a chart, a diagram made for a piece of writing has no real projection
to assign it), so forcing one onto a non-architectural image would be a
category error, not a shortcut.

### `writing`
- title, slug, date, category (article | poetry | dissertation | chapbook)
- body (rich text), optional PDF attachment. Body can embed a
  `figureReference` (a standalone `drawing`, placed inline) or a
  `citedImage` (same shape as a reference, placed inline)
- summary, featured (home page), awards, bibliography (plain strings),
  relatedWriting (companion piece)
- Chapbook only: sequenceLabel ("Day" → "Day 014"), private (gates the
  chapbook and all its poems under `/private`)
- **references**: optional array of `{image, caption, alt, sourceCredit,
  sourceUrl}`. For images that support the piece but aren't the author's
  own work: a cited photo or figure, not an illustration. Rendered as its
  own clearly-labeled, clearly-credited section on the entry page, outside
  both the body prose and `/drawings`, never implied as the author's own.
  Diagrams/maps/photographs the author *did* make themselves go in as a
  standalone `drawing` instead, with that drawing's own `relatedWriting`
  pointing back here, since those belong on the drawings index and these
  explicitly don't.
- draft (boolean): excluded from build

Articles and poetry share this type. Do not split into separate types.

### `poem` (document)
One entry in a chapbook: chapbook (reference to a `writing` with category
chapbook), order (unique within the chapbook, builds the URL), date, body,
starred. No title; identified by sequence label + padded order. One-off
poems are plain `writing` entries with category poetry, not this.

### `photo` (document, standalone)
Personal photography: image, optional caption, optional alt (falls back to
caption), optional location, date (required, sorts `/photography` newest
first). Its own section, deliberately kept separate from the architecture
portfolio rather than mixed into `/drawings`: a personal travel photo
isn't studio work, and `/drawings` is framed as exactly that. No
projection/medium/size: those are architecture-specific (or, for size,
masonry-specific) concepts this type has no use for; `/photography` uses a
plain responsive grid rather than the hand-rolled masonry `/drawings` and
project pages use.

### `siteSettings`
Bio and contact details. Nothing in this category should be hardcoded.
`cvFile` is retired, the CV PDF is generated (see Key features).

### `cv` (single document)
Everything on `/cv` and in its PDF, except location and email, which come
from `siteSettings`: title, about, experience, education, research, awards,
skillGroups, languages. Experience is newest first; the PDF relies on that.
Until it's first published, both the site and the Studio's pre-filled text
come from `site/src/lib/cv-default.json`.

## URL structure

Settled: changing these later means redirects.

```
/                            home
/cv
/portfolio                   project index
/portfolio/[slug]            project page
/drawings                    filterable index of all drawings
/writing                     writing index
/writing/[slug]              includes the dissertation (how-much-does-a-cloud-weigh)
/writing/[slug]/[order]      single chapbook poem
/photography                 personal photography, separate from the portfolio
/colophon
/private/[slug]              password-protected project or chapbook
/private/[slug]/[order]      poem in a private chapbook
/404
/rss.xml
```

301 redirects from the old site: `/aboutme` → `/cv` (`public/_redirects`).
`/portfolio` exists on the new site, so it needs none.

Private projects and chapbooks share `/private/[slug]`, so their slugs
must not collide.

## Key features

Implementation detail and the reasoning behind it live in comments in the
files named here. Read those before changing a feature.

**Drawings index** (`/drawings`): every public project drawing plus
standalone drawings, newest first, filtered by pill toggles in three rows.
- Projection and medium are AND within their own row; year is OR (a drawing
  only has one). Rows are always ANDed together.
- Pill counts follow that: an AND-row pill counts currently-visible drawings
  that also carry the tag, and disables at 0; a year pill counts under the
  other rows' constraints, ignoring its own row.
- No "All" pill, empty selection means everything. Filter state lives in the
  URL query string so it's linkable and the back button works.
- All drawings render at build time; filtering is show/hide via CSS class.

**Masonry** (`/drawings` and `ProjectDetail.astro`): hand-rolled in plain JS.
Items are placed in Studio order into whichever column, or run of columns,
is currently shortest. Re-runs on filter changes and resize.

**Images** (`DrawingImage.astro`): natural aspect ratio, never cropped. The
exception is the `crop` prop for uniform 4:3 project-card thumbnails, cropped
by Sanity's CDN around the image's hotspot. `maxHeight` caps hero images and
lets width follow the aspect ratio.

**Lightbox** (`Lightbox.astro`): one instance per page, opened by any
`[data-lightbox]` element (`<DrawingImage lightbox />`). Steps through the
currently visible triggers in DOM order, so it respects the filter.
- Two frames slide together on navigate, via the Web Animations API. A
  crossfade and a sequential one-frame slide were both tried and rejected.
- `prefers-reduced-motion` is checked in the script, because the global CSS
  rule doesn't reach WAAPI animations.
- Touch zoom is native pinch-zoom; desktop is click to zoom, drag to pan.
- Backdrop stays at 75% black, deliberately not solid. Caption sits below the
  image, not overlaid, with two lines of height reserved so the image doesn't
  shift between drawings.
- Pinch-zoom feel needs checking on a real phone, not just Playwright.

**View Transitions**: enabled. Project thumbnails morph into the project
page hero through a shared `transition:name` (`project-image-${slug}`), from
both the home page and the portfolio index (`ProjectCard.astro`). This is the
main visual flourish on the site, don't break it.

Scripts that add `window`/`document` listeners re-run after every client-side
navigation, so they must remove the previous run's listeners first. See the
cleanup guards in `Lightbox.astro`, `drawings.astro`, `ProjectDetail.astro`.

**Protected pages** (`/private/*`): one shared password for the whole
section, deliberately not per-person access. Checked server-side in
`site/worker/index.ts`, wired in by `assets.run_worker_first` in
`wrangler.jsonc`.
- A correct password sets a signed, 30-day `HttpOnly` cookie. Everything else
  fails closed, including missing secrets (`503`).
- The login page takes its header, footer and CSS from the built `/chrome`
  page. Don't hand-copy them into the Worker.
- Private routes share their components with the public ones, but pass
  `noindex`, never pass `indexable`, and are filtered out of the sitemap.
- Secrets: `PRIVATE_ACCESS_PASSWORD` and `PRIVATE_ACCESS_SECRET`, set from
  `site/` with `npx wrangler secret put <NAME>`. They persist across deploys
  and never go in the repo or the GitHub workflow.
- The gate is for discretion, not secrecy: nothing highly sensitive goes
  behind it.

**Search** (`Search.astro`): Pagefind, indexed from the built HTML by the
`postbuild` script. A header icon opens a native `<dialog>`.
- Only pages with `data-pagefind-body` are indexed. Add it to new public
  pages. Never add it to a private route: shared components only set it when
  passed `indexable`.
- Result titles come from the `<h1 data-pagefind-meta="title">`.
- `/pagefind/pagefind.js` is imported through a `Function` constructor to hide
  it from Vite (vitejs/vite#18551). Don't simplify it to a plain `import()`.

**CV PDF** (`cv-print.astro`, `scripts/cv-pdf.mjs`): the `/cv` download button
serves a one-page A4 PDF made on every build from the same data as the page.
- `postbuild` prints `/cv-print` with an installed Chrome or Edge
  (`CHROME_PATH` overrides), then deletes that page from `dist/`.
- The page fits itself: the largest text and spacing that fit, never under
  8.4pt. Past that it leaves off points from the oldest jobs and the build
  prints a warning for each. If it still can't fit, the build fails.
- Work on its design at `/cv-print` in `npm run dev`.

**Images in writing**: which mechanism to use depends on who made the image.
- The author's own drawing, map or chart: a standalone `drawing` with
  `relatedWriting` set. It appears on `/drawings`. The first one is the
  entry's hero; place others in the body with a `figureReference`.
- Someone else's work: a `citedImage` in the body, or the `references` array
  for a section at the end. Always credited and linked, never on `/drawings`,
  never implied as the author's own.

## Conventions

- Mobile-first CSS. `clamp()` for type scale, `auto-fill` grids over media
  queries where possible, container queries where a component needs its own
  width.
- Touch targets minimum 44px, applies especially to the filter pills.
- Always build `srcset` from Sanity CDN params. Never serve full-resolution
  assets to phones.
- Wide sheets (A1 sections) letterbox at natural aspect ratio in the grid.
  Legible-as-composition on mobile is the bar, not full detail.
- Focal point set per image in the Studio so thumbnails crop sensibly.
- Project descriptions are a sentence or two, a summary not a full write-up.
- `prefers-reduced-motion` and dark mode respected via media queries and
  custom properties.
- Print stylesheet for `/cv`.
- Open Graph images: project pages use their first drawing (`Base`'s
  `ogImage` prop, 1200×630 from Sanity's CDN). Every other page falls back to
  `public/og-default.png`.
- Canonical `<link>` on every page, and a `<link rel="preconnect">` to
  `cdn.sanity.io`.
- Structured data (JSON-LD): sitewide `Person` in `Base.astro`, plus
  `CreativeWork` on public project pages. Always escape with `jsonLd()` from
  `src/lib/seo.ts`; plain `JSON.stringify` isn't safe inside a `<script>`.
- The one above-the-fold image on a page gets `DrawingImage`'s `priority`
  prop (eager, high fetch priority). Everything else stays lazy.

## Deliberately ruled out

- **All-React build**: defeats the purpose of Astro. Islands only.
- **Scroll-driven animation**: ages badly, competes with the drawings.
- **Newsletter**: RSS covers it.
- **Tags, year archives, separate blog**: not enough content to be
  anything but empty scaffolding.
- **Client-side password checks**: not real protection.
- **SVG conversion of drawings**: many contain embedded renders and
  textures. Rasterise to PNG; let Sanity's CDN handle AVIF/WebP.
- **Pyodide / PyScript**: no Python in the browser.
- **Side-by-side project hero and description**: only works with a long
  description.

## Deploying

- **Site, content changes**: automatic. Publishing or unpublishing in Sanity
  fires a webhook that runs `.github/workflows/deploy.yml`.
- **Site, code changes**: automatic. A push to `main` that touches `site/` (or
  the workflow file) runs the same workflow. It can also be run by hand from
  GitHub's Actions tab.
- **Studio**: always manual, `npm run build && npx wrangler deploy` from
  `studio/`. Not `sanity deploy`, which publishes to `*.sanity.studio`.

## Gotchas

- `npm run dev` runs neither the Worker nor Pagefind, so `/private/*` is
  ungated and search looks broken there. To test either, run `npm run build`
  then `npx wrangler dev` (secrets go in `site/.dev.vars`, see
  `.dev.vars.example`).
- `wrangler dev` serves over `http://`, so the `Secure` session cookie may not
  be sent back and login can look broken locally only.
- In dev, plain pages refetch Sanity on every request, but routes using
  `getStaticPaths` (anything with a `[param]`) are cached for the life of the
  dev server. Restart it to see Sanity edits there.
- Sanity's image pipeline only handles raster images. PDFs upload as generic
  files with no transforms.
- `studio/.sanity/` is generated by `sanity dev` and `sanity build`. Don't
  edit or commit it.

## Current status

- Site and Studio are both live, at `cillianloftus.com` and
  `studio.cillianloftus.com`, reading real content from Sanity.
- Every route under "URL structure" is built.
- `/photography` is in the nav but left off the home page's link list until it
  has real photos (see the comment in `index.astro`).
- One private chapbook is published behind the password. No projects are
  private at the moment.
