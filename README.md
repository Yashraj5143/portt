# Arthanisa Design Studio website

Static site for Arthanisa Design Studio, Thane. Plain HTML, CSS and JavaScript: no build step.

Live (once GitHub Pages is switched on): https://yashraj5143.github.io/portt/

## Pages

| File | Page |
| --- | --- |
| `index.html` | Studio: about, founders, how we work, services, empanelment |
| `projects.html` | Projects with photos, filters and a photo viewer |
| `contact.html` | Enquiry form, studio details, map |
| `404.html` | Shown by GitHub Pages for any missing address |

Styles are in `assets/css/site.css`, behaviour in `assets/js/site.js`, fonts in `assets/fonts`, images in `assets/img`.

## Design

The site is set like an architect's drawing set.

- **Logo:** traced to vector from the studio's logo: `assets/img/logo/arthanisa-logo.svg` (full, with tagline) and `arthanisa-mark.svg` (mark only). The header uses the mark and wordmark inline; the footer uses the full logo; `favicon.svg` is the mark.
- **Colours:** paper `#F3F4F1`, ink `#16202B` (the logo colour), blueprint blue `#1D4E73`.
- **Type:** Poppins (400, 500, 600) for everything. Source Serif 4 italic only for the Sanskrit words, the hero annotations and the quote. Poppins is under the SIL Open Font License (`assets/fonts/Poppins-OFL.txt`).
- **Hero:** the logo mark drawn as an elevation, annotated with what the name means (*Arth*, meaningful; *Nisa*, home). Its outline draws and then fills in on load, and its layers lean toward the pointer and drift as you scroll.
- **Interaction:** a blue progress line under the header follows the scroll; the photo under the hero moves slower than the page; the four steps open one at a time with a line that fills up to the chosen step; hovering a small project photo shows it in the large frame; filtering projects animates the cards into place. All motion stops for visitors who ask for reduced motion.
- **Footer:** a drawing title block on every page; the "Sheet" cell names the current page.

## Editing

**Photos:** every photo space on the site names the file it expects. Put a photo with that name in the right folder and it appears by itself; until then a crossed box with the file name shows in its place. The file lists are in `assets/img/founders/README.txt` and `assets/img/projects/README.txt`.

- Founders: `assets/img/founders/meher.jpg`, `shirin.jpg` (upright, 4:5).
- The four steps: `assets/img/stages/stage-1.jpg` to `stage-4.jpg` (4:3).
- Projects: `assets/img/projects/<project id>-1.jpg`, `-2.jpg`, `-3.jpg`. Photo 1 is the large one and is also used in Selected work on the home page. Clicking any project photo opens a full-screen viewer with Previous and Next.

**Add a project:** in `projects.html`, copy one `<article class="project">` and change its text, its `id` and its photo file names. Set `data-cat` to `architecture`, `interior` or `concepts`. The filter counts update themselves. To change which three projects appear in Selected work, edit the three cards in `index.html`.

**Enquiry form:** sends through [Web3Forms](https://web3forms.com) to whichever inbox the `access_key` in `contact.html` is registered to. If the key is removed or a send fails, the visitor is told to email or call instead.

**Domain:** if the site moves to its own domain, replace `https://yashraj5143.github.io/portt/` in the four HTML files, `robots.txt` and `sitemap.xml`, and change `<base href="/portt/">` in `404.html` to `/`.

## Still needed from the studio

- Founder portraits and project photographs (see Photos above), and real project details. The nine projects listed are carried over from the previous site, which marked them as placeholders.
- The exact empanelment scope for MCGM and Mumbai Port Authority (shown as "Empanelled consultant" for now), and written confirmation that the government emblems may be used.
- Social profile links. The old footer pointed them at `#`, so they were left out until real URLs exist.
- A short privacy notice, since the form collects names, emails and phone numbers.
