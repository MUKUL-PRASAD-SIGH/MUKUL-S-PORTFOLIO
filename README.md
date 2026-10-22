<div align="center">

# Mukul Prasad · Portfolio

[![Netlify Status](https://api.netlify.com/api/v1/badges/d6982cb6-def5-42d7-9a78-481b7caaeadb/deploy-status)](https://app.netlify.com/projects/mukulprasad/deploys)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Personal portfolio of **Mukul Prasad**, an AI/ML engineer building multi-agent systems, graph ML, RAG pipelines and full-stack products.

[🌐 Live site](https://mukulprasad.netlify.app/) · [📄 Resume](https://mukul-prasad-sigh.github.io/MyResume/RESUME.pdf) · [💼 LinkedIn](https://www.linkedin.com/in/mukulprasad1) · [📧 Email](mailto:mukulprasad958@gmail.com)

![Portfolio preview](assets/preview.jpg)

</div>

## Highlights

- **Smooth 3D background.** A Three.js robot codes at a glowing desk while the camera drifts around it. Near the contact section it stands up, walks out from behind the desk and waves. All motion runs in one `requestAnimationFrame` loop with frame-rate independent easing. There are no per-frame layout reads and no shadow maps, and resolution scales down automatically on slow devices. The loop pauses in background tabs and renders a single still frame when the visitor prefers reduced motion.
- **Compact, consistent UI.** One small design system: Inter and Fira Code, dark surfaces and a cyan → violet → pink accent. It works down to phone widths, with a mobile menu, active-section highlighting and keyboard focus styles.
- **Data-driven projects.** Cards render from `js/projects.js`, with filters (Agents & LLMs, ML & data, Full-stack, Live, Demos), award badges and GitHub, demo and live links. YouTube demos play in an in-page player.
- **Fast by default.** There's no UI framework and icons are inline SVG. The 3D scene and reCAPTCHA load lazily, and the profile photo is a 13 KB WebP.
- **Contact form** on Netlify Forms, protected by reCAPTCHA v2.
- **SEO and sharing.** Descriptive meta tags, an Open Graph / Twitter preview image, JSON-LD `Person` data, a sitemap and `robots.txt`.

## Project structure

```
├── index.html            Page markup and content: sections, meta tags, contact form
├── styles.css            Design system and layout
├── script.js             UI behaviour: nav, reveal-on-scroll, terminal, projects, demo player, form
├── js/
│   ├── background.js     Three.js "hacker lab" background scene
│   └── projects.js       Project data rendered into the Projects section
├── assets/               Favicon, social preview image, profile photo, README preview
├── api/submit-form.js    Optional Vercel function that emails form submissions
├── netlify.toml, _redirects, vercel.json   Hosting configuration
└── 404.html
```

## Run locally

It's a static site, so any static file server works:

```bash
npx serve .              # or: python3 -m http.server 8000
```

On `localhost` the contact form simulates a successful send instead of posting to Netlify.

## Updating content

- **Projects:** edit `js/projects.js`. Each entry has a `name`, `emoji`, `description`, `tech` tags, `categories` (`agents`, `ml`, `web`) and an accent `color`. It can also have an award `badge` or an event `context` line, plus `repo`, `demo` and `live` URLs. The first nine entries show before "Show all".
- **Experience, achievements, skills and contact details** live directly in `index.html`.
- **Background scene:** the `CAMERA` and `ROBOT` constants at the top of `js/background.js` control the orbit, framing and the robot's greeting walk. The `initBackground()` options in `script.js` set how far the scene shifts beside the text and how much it dims behind content.

## Tech

| Area | Tech |
| --- | --- |
| UI | HTML, CSS, vanilla JavaScript (ES modules) |
| 3D | Three.js r158 |
| Fonts | Inter, Fira Code (Google Fonts) |
| Icons | Lucide paths as an inline SVG sprite |
| Hosting | Netlify, with Netlify Forms and reCAPTCHA v2 |

## License

MIT. See [LICENSE](LICENSE).
