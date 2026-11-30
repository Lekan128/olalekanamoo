# olalekanamoo.com

Plain HTML, CSS and a little JavaScript. No framework and no build step, so it loads fast.

Everything that gets published lives in `public/`.

| Page | What it's for |
| --- | --- |
| `index.html` | Main site (Classic mode): built to bring in leads |
| `tree.html` | Tree mode: pick fruit off the tree to explore roles, projects and certificates |
| `roots.html` | Mechanical engineering background |
| `thanks.html` | Shown after the contact form is sent without JavaScript |

## Design

The site is built on **Clearleaf**, my design system (`~/Documents/my-design`): Pine + Sage colour tokens in light and dark, Source Sans 3 for reading, Bricolage Grotesque for headings, and one Mr Dafoe script word per page. All colours are tokens at the top of `public/assets/css/site.css`, and the tree illustration's colours are at the top of `tree.css`.

- **Signature layer:** `public/assets/js/leaf.js` is the falling leaf. It shows on calm pages, stays quiet near the contact form and falls once as a moment when a message is sent or the whole tree is picked. It's off with reduced motion, and visitors can switch it off in the footer. Delete the file to retire it.
- **Àdìrẹ textures:** `public/assets/img/adire-band.svg` was generated from the Clearleaf template with the seed `olalekan-amoo`. It's used only on the footer band, never behind text.

## Preview locally

```sh
cd public && python3 -m http.server 4321   # then open http://localhost:4321
```

## Deploy (Netlify, free)

1. Push this folder to GitHub, then choose **Add new site → Import from Git** in Netlify. No build command is needed; the publish directory is `public` (already set in `netlify.toml`).
2. The contact form works automatically through Netlify Forms. Submissions show up under **Site → Forms**. Turn on email notifications there.
3. Point your domain at the site. If it isn't `olalekanamoo.com`, update the `canonical` and `og:` URLs in the three HTML files.
4. When you change CSS or JS, bump the `?v=` date on the `<link>` and `<script>` tags in every HTML page so browsers fetch the new files instead of mixing new HTML with old styles.

## Editing content

- **Tree mode content:** the `items` list at the top of `public/assets/js/tree.js`. `branch` and `t` set where each fruit hangs.
- **Photos:** the full-size originals live in `photos/` and are never published. Run `npm install && npm run images` to regenerate the compressed sizes in `public/assets/img/`.
- **Résumé:** replace `public/files/Olalekan-Amoo-Software-Engineer-Resume.pdf`, keeping the same file name. The mechanical engineering résumé isn't published because it contains a home address; the Roots page asks visitors to request it by email instead.
