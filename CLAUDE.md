# Working on rrobinson.me

Astro static site, see README.md for layout and deploy. Pushes to `main` that only touch Markdown
(`**.md`) or `deploy/` do not trigger the deploy workflow; run it by hand (workflow_dispatch) when needed.

## SEO: check on every edit

Every change to this site should keep or improve search visibility. Follow Google's SEO Starter Guide
(https://developers.google.com/search/docs/fundamentals/seo-starter-guide). Before you finish an edit:

- **Titles and descriptions:** every page passes a unique, accurate `title` (or `fullTitle`) and `description`
  to `Base.astro`. Descriptions are one or two plain sentences, about 150 characters, that say what the page is.
  Name the person (Rapheal Robinson) and the role where it is natural, never as a keyword list.
- **No keyword stuffing:** no `meta keywords`, no hidden text, no repeated phrases, no claims the page can't back
  up (for example "best SRE in Illinois").
- **Headings:** one `<h1>` per page that matches the page's subject; `<h2>`/`<h3>` in order.
- **Links:** descriptive link text ("Download the DevOps résumé"), not "click here". Internal links have no
  trailing slash, matching the canonical URLs and the sitemap.
- **Images:** meaningful `alt` text on every informative image (`coverAlt` in project frontmatter); `alt=""` only
  when the image is decorative or the link already has visible text.
- **Structured data:** pages about the person use the shared `PERSON` JSON-LD in `src/site.ts`; posts get
  `BlogPosting` from `src/pages/writing/[id].astro`. Keep `PERSON` true (job title, region IL, sameAs links).
- **Files:** descriptive, lowercase, hyphenated file names (for example
  `rapheal-robinson-resume-devops-site-reliability-engineer.pdf`). Non-page files that should be found go in the
  sitemap's `customPages` in `astro.config.mjs`.
- **Crawling:** `public/robots.txt` allows everything and points to `/sitemap-index.xml`; keep it that way.
  New pages appear in the sitemap automatically.
- **Speed:** keep images small (compress before adding to `public/media`), lazy-load below the fold, and don't
  add third-party scripts without a reason; the CSP in `security-headers.inc` must allow anything you add.
- **Check:** run `npm run build` and confirm the page's `<title>`, description, canonical URL and JSON-LD in
  `dist/`.
