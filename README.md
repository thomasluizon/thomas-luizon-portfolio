# Thomas Luizon Portfolio

The one-page portfolio of Thomas Luizon, a senior full-stack engineer. It has the look of the landing page of Orbit: flat dark, light and orange sections, each one with its own 3D scene.

English is the default language. Portuguese is an option in the language switch. The site saves the language only when a visitor picks one.

## Stack

- Astro
- TypeScript
- three.js

## Where things are

| Path | What it holds |
|---|---|
| `src/data/text.ts` | Each text in English and in Portuguese |
| `src/data/site.ts` | The links, the email and the address of the contact form |
| `src/components` | One component for each section |
| `src/scripts/page.ts` | Language, menu, form, titles |
| `src/scene/scenes.js` | One scene for each section |
| `src/scene/cast.js` | The stage that ties a scene to the page, and the solids |
| `src/scene/kit` | The drawing kit that the landing page of Orbit uses too |

A visitor can pause the scenes. With reduced motion, each scene shows one still picture. Without WebGL, the page keeps all its texts and the photo.

## Scripts

```bash
npm install
npm run dev
npm run check
npm run build
npm run preview
```
