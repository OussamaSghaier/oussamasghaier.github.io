# Personal website: Oussama Ben Sghaier

A static site (plain HTML, CSS and JavaScript, no build step). All content lives in
`config/`; the pages read it in the browser.

## Updating content

| What | File |
|---|---|
| Name, title, bio, email, social links, research interests, languages | `config/profile.json` |
| News on the home page | `config/news.json` |
| Publications | `config/publications.bib` |
| Education and experience | `config/career.json` |
| Teaching and talks | `config/teaching.json` |
| Program committees, reviewing, organizing | `config/services.json` |
| Awards | `config/awards.json` |
| CV PDF, photo, paper PDFs | `assets/` |

**Publications:** paste BibTeX from Google Scholar, DBLP or a DOI page into
`config/publications.bib`. The notes at the top of that file list the extra fields the site
understands (`pdf`, `code`, `award`, `status`, `selected`, ...). Google Scholar writes the
name as `Sghaier, Oussama Ben`: change it to `Ben Sghaier, Oussama`.

**Social links:** a link with an empty `"url"` is hidden. Supported platforms: `github`,
`linkedin`, `scholar`, `orcid`, `x`, `bluesky`.

**Email:** written in two parts, `"email": { "user": "name", "domain": "example.com" }`, so the
full address appears nowhere on the site and spam bots cannot collect it. Visitors see
`name [at] example [dot] com`, and email links build the real address only when clicked.

**Updating the CV:** replace `assets/curriculum_vitae.pdf`, keeping the same file name.

## Previewing locally

The pages load their content with `fetch`, so they must be served, not opened as files:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploying (GitHub Pages)

1. Create a GitHub repository. Name it `<username>.github.io` to get that address, or use
   any name to get `<username>.github.io/<name>/`.
2. Push this folder to it.
3. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch**,
   then choose `main` and `/ (root)`.
4. The site is live a minute later. `404.html` is used automatically for unknown pages.

For a custom domain, add it under **Settings → Pages → Custom domain** and follow
GitHub's DNS instructions.

The site works on any static host (Netlify, Cloudflare Pages, a university web server):
upload the folder as is.

## Code layout

- `js/site.js`: navigation, footer, light/dark toggle (shared by every page).
  The list of pages in the navigation is at the top of this file.
- `js/lib/publications.js`: reads the `.bib` file (with
  [@retorquere/bibtex-parser](https://www.npmjs.com/package/@retorquere/bibtex-parser))
  and renders publication cards.
- `js/pages/*.js`: one script per page.
- `styles.css`: all styling. Light and dark colors are defined at the top.
