# Arthanisa Design Studio website

Static site for Arthanisa Design Studio, Thane. Plain HTML, CSS and JavaScript: no build step.

Live (once GitHub Pages is switched on): https://yashraj5143.github.io/portt/

## Pages

| File | Page |
| --- | --- |
| `index.html` | Studio: about, founders, how we work, services, empanelment |
| `projects.html` | Project register with filters |
| `contact.html` | Enquiry form, studio details, map |
| `404.html` | Shown by GitHub Pages for any missing address |

Styles are in `assets/css/site.css`, behaviour in `assets/js/site.js`, fonts in `assets/fonts`, images in `assets/img`.

## Design

The site is set like an architect's drawing set.

- **Colours:** paper `#F3F4F1`, ink `#16202B`, blueprint blue `#1D4E73` (the same blue and ink as the logo mark).
- **Type:** Poppins (400, 500, 600) for everything. Source Serif 4 italic only for the Sanskrit words, the hero annotations and the quote. The ARTHANISA wordmark keeps its Absans logo cut. Poppins is under the SIL Open Font License (`assets/fonts/Poppins-OFL.txt`).
- **Hero:** the logo mark drawn as an elevation, annotated with what the name means (*Arth*, meaningful; *Nisa*, home). It draws itself once on load, and stays still for visitors who ask for reduced motion.
- **Footer:** a drawing title block on every page; the "Sheet" cell names the current page.

## Editing

**Add a project:** in `projects.html`, copy one `<tr>` in the table and change the text. Set `data-cat` to `architecture`, `interior` or `concepts`. The filter counts update themselves.

**Enquiry form:** sends through [Web3Forms](https://web3forms.com) to whichever inbox the `access_key` in `contact.html` is registered to. If the key is removed or a send fails, the visitor is told to email or call instead.

**Domain:** if the site moves to its own domain, replace `https://yashraj5143.github.io/portt/` in the four HTML files, `robots.txt` and `sitemap.xml`, and change `<base href="/portt/">` in `404.html` to `/`.

## Still needed from the studio

- Real project details and photographs. The nine projects listed are carried over from the previous site, which marked them as placeholders.
- The exact empanelment scope for MCGM and Mumbai Port Authority (shown as "Empanelled consultant" for now), and written confirmation that the government emblems may be used.
- Founder portraits, if wanted.
- Social profile links. The old footer pointed them at `#`, so they were left out until real URLs exist.
- A short privacy notice, since the form collects names, emails and phone numbers.
