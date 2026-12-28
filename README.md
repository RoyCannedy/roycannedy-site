# Roy Cannedy, personal site

Personal site for Roy Cannedy: Data Science at Baylor University, Bayesian network
research, web development, and live sound production.

**Live site:** https://roycannedy.github.io/roycannedy-site/

## Pages

`index`, `brado`, `research`, `projects`, `belonging`, `web`, `sound`, `resume`, and `404`, each a
`.qmd` with a raw HTML body. Nav and footer are shared includes in `_includes/`.

## Design

"Signal": one typeface (Archivo, self-hosted), warm near-black, one amber accent. Amber marks
data, live controls, and links. `styles.css` holds the whole system and `js/main.js` the interactive parts:

- Home chart: simulated points with a live Gaussian kernel smoother
- Home timeline: set each `.clip` with `data-from` and `data-to` (leave `data-to` off for ongoing work)
- Beta sweep: arc directions transcribed from the research poster
- Belonging player: a one-minute excerpt of the sonification

## Editing

Edit the `.qmd` files directly; the page bodies are raw HTML blocks.
To preview locally:

```bash
quarto preview
```

## Deploying

Pushing to `main` triggers `.github/workflows/quarto-publish.yml`, which runs
`quarto render` and publishes `_site/` to GitHub Pages. Nothing to build by hand.
