# Makers Lab – landing site

Mirror of https://makerslab.framer.ai with Framer's runtime bundled locally, so entrance, hover and loop animations run.

```
index.html, 404.html
projects/ method/ contact/        page shells
projects/{jayga,orderific,purno,zevian}/
animations/runtime/*.mjs          Framer + motion bundles (loaded by every page)
animations/cms/*.framercms        local project data (Purno, Zevian, Eve, Orderific)
animations/appear/*.json          entrance-animation configs (reference)
animations/animator.js            appear runtime (reference)
```

## Run locally
`python -m http.server 8000` then open http://localhost:8000 (must be served from the site root).

## Hosting
Framer's client router uses absolute paths (`/projects/zevian`), so serve the site at a domain root: a custom domain on GitHub Pages, Netlify, Vercel or Cloudflare Pages.
At `https://<user>.github.io/firstform/` the page loads, but client-side navigation will not resolve.
Images and fonts still load from framerusercontent.com.

## Project data
Projects load from `animations/cms/`, not from the Framer CMS, so edits made in Framer do not reach this site. The files are binary, and their index byte ranges are listed in `animations/runtime/JHQOnPUT0.BxXyq0lS.mjs`: change both together, plus the matching `projects/<name>/index.html`.
