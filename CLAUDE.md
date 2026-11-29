# alvi75.github.io

Personal academic website for Zahidul Haque Alvi.

## Tech Stack
- Static HTML site (no build process or templating)
- Bootstrap 4.3.1 + Material Design Bootstrap (MDB)
- jQuery, Masonry (card grid layout), Highlight.js (code blocks), MathJax
- Fonts: Roboto, Roboto Slab, Source Code Pro, FontAwesome, Academicons

## Structure
- `index.html` — Home/About page (has contact icons in navbar instead of brand name)
- `cv/index.html` — CV page
- `projects/index.html` — Projects with card grid (Masonry layout)
- `publications/index.html` — Publications with abstract/bibtex toggles
- `teaching/index.html` — Teaching experience
- `blog/index.html` — Blog listing (loads posts from `/blog.json`), with an RSS feed link
- `feed.xml` — RSS feed of blog posts; `sitemap.xml` — public pages (robots.txt points to it; `news/` and `projects_backup/` are left out)
- `blog/*.html` — Individual blog post pages
- `blog/harness-a-to-z.html` — "Harness A to Z", a course + living literature review: Section 1 is the author's guide (must stay word-for-word identical to his markdown source); Sections 2–12 are added around it (how the papers were chosen, write-ups of 50 papers by topic, a table of all 50) plus the course-path note (with a short "Start here" path) and the update log. Section 12 is one table of every paper in the blog: the papers only Section 1 cites (one-liners in the build kit's `guide_papers.json`, checked against each abstract) and the 50 reviewed ones. Section 13 (`open_questions.html` in the build kit) updates Part 20's open questions from the 50 papers, since Part 20 itself cannot change. The page is generated from the markdown and the paper write-ups, not hand-edited. Each paper write-up has a "How it works" diagram (step numbers only where steps run in order, so yes/no branches are one decision step; icons in `assets/img/icons/` are free Flaticon icons by Magnific, one icon = one idea across the post, and the Credits list links only the icons in use; Figures 2, 6 and 7 use the same icons with yellow number badges), and where reuse is allowed a verbatim code excerpt pinned to a commit and a CC BY figure in `assets/img/papers/` credited in its caption; a Credits section ends the post. Figures in `assets/js/harness-figures.js` (built on `paper-viz.js`; token numbers are the guide's own made-up example), YAML highlighting from `assets/js/highlight-yaml.min.js` (loaded on this page only). The page widens `.content` and shows a sticky side contents list at >= 1200px.
- `assets/` — CSS, JS, fonts, images
- `projects/multitask_peft/`, `projects/peft_review/` — paper pages with interactive figures: shared helpers in `assets/js/paper-viz.js` + `assets/css/paper-viz.css`, data and figure code in `assets/js/multitask-peft-figures.js` and `assets/js/peft-review-figures.js` (every value cites its table/figure in the paper)

## Key Conventions
- Navigation is duplicated inline in every page (not shared/templated) — must update ALL pages when adding/removing nav items
- Nav order: About, CV, Projects, Publications, Teaching, Blog
- Active page gets `navbar-active font-weight-bold` class on its `<li>`
- Home page navbar has contact icons instead of brand name; all other pages have "Zahidul Haque" brand
- All content is hardcoded HTML; blog listing is the only page that loads data from JSON (`blog.json`)
- Dark theme: background `#0a0a0a`→`#1a1a1a`, accent `#fbbf24` (amber), cards `rgba(30,30,30,0.6)`
- Card style: `border-radius: 4px`, hover `translateY(-4px)` + `box-shadow: 0 8px 20px rgba(0,0,0,0.4)`
- Blog post pages use serif reading font (Georgia), callout boxes (insight/warning/detail/critical), syntax-highlighted code blocks, copy buttons on code blocks (`assets/js/code-copy.js` + `assets/css/code-copy.css`; text diagrams in `pre.diagram` get none), and a reading time in `.article-meta` (words outside code and figures / 225, rounded up)
- Blog posts share `assets/js/post-toc.js` + `assets/css/post-toc.css` (one contents list: sticky side list at >= 1200px, fold-out box below; hides the hand-written contents box) and `assets/js/share.js` + `assets/css/share.css` (LinkedIn / X / Facebook / copy-link, plain links, no third-party scripts)
- Security: every page has a Content-Security-Policy `<meta>` (self, Google Fonts, cdnjs; inline scripts allowed for the existing inline snippets) — a new outside script or font host must be added there or it will be blocked; imagesLoaded is self-hosted (`assets/js/imagesloaded.pkgd.min.js`, v4.1.4, sha512 checked against cdnjs); the deploy workflow pins actions to commit SHAs
- Page width: pages keep the template's 800px `.content`; the author rejected wider pages. Blog cards fill that column so they line up with the navbar
- Site-wide CSS at the end of `main.css`: dark `color-scheme` (dark scrollbars), focus rings only for keyboard focus, a visible focus ring on the navbar toggler, a darker footer link (the footer is white). Every page has `<html lang="en">`
- Adding a blog post: add it to `blog.json` with a `published` date (YYYY-MM-DD), add an `<item>` to `feed.xml` and a `<url>` to `sitemap.xml`, and include the CSP meta, the RSS `<link rel="alternate">`, and the code-copy, post-toc and share CSS/JS in the page

## Commands
- Local dev: `python -m http.server 8080` from repo root, then visit `http://localhost:8080/`
- Deploy: push to `main` — GitHub Pages auto-deploys
