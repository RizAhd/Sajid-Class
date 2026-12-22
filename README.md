# Elite Education

Website for MJM Sajid's maths classes, Grade 6 to Grade 11, Sri Lanka.

Live: https://rizahd.github.io/Sajid-Class/

It is a plain HTML, CSS and JavaScript site. There is nothing to install or build.

| File | What it holds |
|---|---|
| `index.html` | All the text and sections |
| `assets/style.css` | Colours, type and layout. The colours are at the top, under `:root` |
| `assets/main.js` | Smooth scroll, animations, maths activities, quiz and form |
| `assets/img/` | Teacher photo and study photographs |
| `assets/vendor/` | GSAP, ScrollTrigger, Lenis and the KaTeX stylesheet |

## Common changes

- **Teacher photo:** replace `assets/img/mjm-sajid.webp` with a cut-out (transparent background) of the same shape, 720 x 1110.
- **Phone number:** search for `94757774909` and `075 77 74 909` in `index.html`, and change `PHONE` at the top of `assets/main.js`.
- **Text:** edit it directly in `index.html`.

## Preview on your computer

```sh
npx serve .
```

## Publish

GitHub Pages serves the `gh-pages` branch. After committing to `main`:

```sh
git push origin main main:gh-pages
```

## Credits

The page layout follows the MaestroClass Framer template by Struxent. The code, text and maths visuals here were made for this site. Study photographs are CC0, from StockSnap and rawpixel. Fonts: Instrument Serif and Host Grotesk (SIL Open Font License). Maths typesetting: KaTeX (MIT). Motion: GSAP (standard no-charge licence) and Lenis (MIT).
