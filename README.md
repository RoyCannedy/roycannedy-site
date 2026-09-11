# Roy Cannedy, personal site

Personal site for Roy Cannedy: Data Science at Baylor University, Bayesian network
research, web development, and live sound production.

**Live site:** https://roycannedy.github.io/roycannedy-site/

## Pages

| Page | Source | What's on it |
|---|---|---|
| Home | `index.qmd` | Hero, facts strip, four bento tiles, experience rows, contact |
| Résumé | `resume.qmd` | Full résumé content, scroll timeline, skills, embedded PDF |
| Research | `research.qmd` | Beta-divergence scoring, poster PDF |
| Web | `web.qmd` | Vertical Ministries, TLPCA, Quarto work |
| Sound | `sound.qmd` | Production credits |
| Projects | `projects.qmd` | Baylor Faith Survey, research link |

Nav and footer are shared includes in `_includes/`, pulled in by
`include-before-body` / `include-after-body` in `_quarto.yml`.

## Design

Plain HTML and CSS on top of Quarto, with no build step beyond `quarto render`
no runtime dependencies. Fonts (Fraunces + Satoshi) and every asset are
self-hosted, so nothing is fetched from a third party.

The design system is ported from the Victoria Haynes portfolio's classic
layout, repainted on a dark slate palette with a single blue accent.
Shape rule: buttons and tags are pills, cards and media are 14px.
Motion is a session-gated preloader, a typewriter headline, scroll reveals,
and a scroll-driven timeline on the résumé page, all disabled under
`prefers-reduced-motion`.

## Editing

Edit the `.qmd` files directly; the page bodies are raw HTML blocks.
To preview locally:

```bash
quarto preview
```

## Deploying

Pushing to `main` triggers `.github/workflows/quarto-publish.yml`, which runs
`quarto render` and publishes `_site/` to GitHub Pages. Nothing to build by hand.
