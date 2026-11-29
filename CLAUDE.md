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
- `blog/harness-a-to-z.html` — long guide post; guide text must stay word-for-word identical to the author's markdown source (only wrappers, figures, the living-guide note, the reading list and the update log are added around it). Figures in `assets/js/harness-figures.js` (built on `paper-viz.js`; token numbers are the guide's own made-up example), YAML highlighting from `assets/js/highlight-yaml.min.js` (loaded on this page only). The page widens `.content` and shows a sticky side contents list at >= 1200px.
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
- Adding a blog post: add it to `blog.json` with a `published` date (YYYY-MM-DD), add an `<item>` to `feed.xml` and a `<url>` to `sitemap.xml`, and include the RSS `<link rel="alternate">` and the code-copy CSS/JS in the page

## Commands
- Local dev: `python -m http.server 8080` from repo root, then visit `http://localhost:8080/`
- Deploy: push to `main` — GitHub Pages auto-deploys
