# Roy Cannedy, personal site

Personal site for Roy Cannedy: Data Science at Baylor University, Bayesian network
research, web development, and live sound production.

**Live site:** https://roycannedy.github.io/roycannedy-site/

## Pages

`index`, `brado`, `research`, `projects`, `belonging`, `web`, `sound`, `resume`, and `404`, each a
`.qmd` with a raw HTML body. Nav and footer are shared includes in `_includes/`.

## Design

"Patchwork": every page is a quilt of flat color patches with stitched edges, in colors from the
Belonging triptych. One typeface, Bricolage Grotesque, self-hosted. `styles.css` holds the system:

- Home: `.quilt` with `.patch` tiles, sized with `.c4` to `.c8` out of 12 columns
- Inner pages: `.page-head` plus `.block` sections; heading patch colors cycle automatically
- `.block > .full` is the dark patch for charts, photos and controls
- `js/main.js`: menu, résumé timeline (`data-from`, `data-to` on each `.clip`), beta sweep, audio player, lightbox

## Editing

Edit the `.qmd` files directly; the page bodies are raw HTML blocks.
To preview locally:

```bash
quarto preview
```

## Deploying

Pushing to `main` triggers `.github/workflows/quarto-publish.yml`, which runs
`quarto render` and publishes `_site/` to GitHub Pages. Nothing to build by hand.
