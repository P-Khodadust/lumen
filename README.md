<div align="center">

<img src="src/app/icon.svg" alt="" width="72">

# Lumen

### A landing page where the visitor moves the light

![Next.js 16](https://img.shields.io/badge/Next.js-16-1c1c1c?style=flat-square)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0b7a94?style=flat-square)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-2f7d32?style=flat-square)
![WebGL 2](https://img.shields.io/badge/WebGL-2-990000?style=flat-square)
![Sanity](https://img.shields.io/badge/Sanity-CMS-a62b4f?style=flat-square)
[![MIT](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)](LICENSE)

**[Live demo](https://lumen-relight.vercel.app)** · [What it does](#-what-it-does) · [Figma to production](#-how-i-go-from-figma-to-production) · [How it works](#-how-it-works) · [Speed](#-speed-and-accessibility) · [Run it locally](#-run-it-locally) · [Deploy](#-deploy)

<img src="docs/images/scroll.webp" alt="Scrolling through the page: the light follows the pointer, a photo is relit in four steps, photos move sideways, and the blog opens" width="100%">

<sub>[Watch the full recording](docs/scroll.webm)</sub>

</div>

---

Lumen is a made-up AI product that changes the light in product photos after the shoot. The page shows this instead of only saying it: the pointer is the lamp, and shadows and reflections follow it live in the browser.

The product, its customers and its prices are invented. The design, the code and the animations are real, and that is what this project is about.

## ✨ What it does

| | |
|---|---|
| **Movable light** | A still life that is lit again in every frame. On phones, scrolling moves the lamp. |
| **Studio lights** | The theme switch also turns the studio lights on and off in the photo. |
| **Scroll story** | The page holds still while one flat photo gets measured, lit and exported in four versions. |
| **Feature tiles** | Five small tools to try: compare two lights, set the lamp's color, relight a folder, get other sizes, check brand colors. |
| **Sideways gallery** | Five products that switch from flat to finished light as they pass. |
| **Numbers, quotes, prices** | Counters, a carousel for quotes, and prices that roll between monthly and yearly. |
| **Blog** | The old page goes dark and light moves over the new one, while the cover photo travels from the list to the post. |
| **Editor** | Texts, prices, quotes, questions and posts are changed at `/studio`, without a developer. |
| **For everyone** | Works with the keyboard and screen readers. With reduced motion, the pinned scenes turn into normal sections. |

| Lights off | Lights on |
|---|---|
| ![The start of the page in the dark theme, with one warm lamp on a white jug](docs/images/hero-dark.jpg) | ![The same scene in the light theme, evenly lit in pink](docs/images/hero-light.jpg) |
| ![The scroll story at the step where two lamps are placed](docs/images/story.jpg) | ![Three plans with their prices in the light theme](docs/images/pricing.jpg) |
| ![The first feature tiles with a before and after photo of a fruit bowl](docs/images/features.jpg) | ![The gallery with a watch, a camera and a fruit bowl](docs/images/use-cases.jpg) |

<p align="center">
  <img src="docs/images/phone-hero.jpg" alt="The start of the page on a phone" width="30%">
  <img src="docs/images/phone-story.jpg" alt="The scroll story on a phone" width="30%">
  <img src="docs/images/phone-blog.jpg" alt="The blog on a phone" width="30%">
</p>

## 🎨 How I go from Figma to production

Lumen started from a written design spec instead of a Figma file. With a client's file, the steps are the same, and the file replaces the spec.

1. **Read the file before writing code.** I list the colors, type sizes, spacing and components, and ask about what a still picture can't show: hover, loading, errors, long texts, and the widths between the phone and desktop frames.
2. **Turn styles into tokens.** Colors, type and spacing become variables in one place, named like in Figma. Here that is [`globals.css`](src/app/globals.css). When a color changes in the design, it changes once in the code.
3. **Build the parts, then the page.** Buttons, inputs and tiles come first, with all their states. Pages are put together from them, so the tenth section goes faster than the first.
4. **Agree on motion early.** I show one animated section before building the rest. Durations and easing are tokens too, so everything moves in the same way.
5. **Compare with the design at real sizes.** Every section gets checked at 375, 768, 1280, 1440 and 1920 px, in both themes. I fix the difference in the token or the component, not in one spot.
6. **Hand the words to the client.** Texts, prices and posts go into a CMS with clear field names, so small changes don't need me.
7. **Measure before launch.** Speed, contrast, keyboard, reduced motion, search and link previews are checked on the finished build, and the numbers go into the handover.

## 🔧 How it works

```mermaid
flowchart LR
  subgraph prepare [Made once]
    blender["Blender<br>renders the scene"] --> maps["Color, surface<br>and shadow maps"]
  end
  subgraph server [Next.js server]
    content["src/sanity/content.ts"]
    pages["Finished pages<br>refresh after 60 s"]
  end
  subgraph browser [Browser]
    still["Still photo<br>visible at once"]
    light["Light shader<br>(WebGL 2)"]
    scroll["Scroll scenes<br>(GSAP, Lenis)"]
  end
  studio["Editor at /studio"] --> sanity[("Sanity")]
  sanity --> content
  local["Texts in src/content"] -- "no Sanity project" --> content
  content --> pages --> still
  still -- "fades into" --> light
  maps --> light
  pointer(["Pointer"]) --> light
  scroll --> light
```

**The light is calculated, not filmed.** Blender renders the scene once and stores the color, shape and roughness of every pixel, plus the shadows of 28 lamp positions. A small shader uses these maps to light the photo from any position in between. There is no 3D library in the page.

**The page does not wait for the light.** It starts with a still photo of the same scene. The live version loads afterwards in short turns and fades in at the same spot. Devices without a graphics chip keep the still.

**Animations live in hooks.** Sections only say what should happen, and each hook knows how to clean up and what to do with reduced motion.

| Hook | What it does |
|---|---|
| [`useLitHeadline`](src/hooks/use-lit-headline.ts) | Switches a headline on letter by letter, as if a lamp passes over it. |
| [`useScrollLit`](src/hooks/use-scroll-lit.ts) | Does the same while the headline scrolls into view. |
| [`usePinnedScroll`](src/hooks/use-pinned-scroll.ts) | Holds a section in place and reports the scroll progress from 0 to 1. |

**The site works without the CMS.** With no Sanity project connected, the same texts come from the code.

| Part | Where |
|---|---|
| Colors, type, spacing, page change | [`src/app/globals.css`](src/app/globals.css) |
| Sections of the home page | [`src/components/sections`](src/components/sections) |
| Light | [`src/components/relight`](src/components/relight) |
| Scroll story | [`src/components/story`](src/components/story) |
| CMS fields and loading | [`src/sanity`](src/sanity) |
| Texts | [`src/content`](src/content) |
| Scenes, stills and recordings | [`scripts`](scripts) |

**Built with** Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP with ScrollTrigger and SplitText, Lenis, Motion, Base UI, Sanity, Vitest and Playwright.

## 📏 Speed and accessibility

Lighthouse 13.9, phone test of the production build:

| | Home, with the live light | Home, without a graphics chip | Blog and posts |
|---|---|---|---|
| Performance | 98 | 100 | 100 |
| Accessibility | 100 | 100 | 100 |
| Best practices | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 |
| Largest content visible | 0.9 s | 0.9 s | 1.0 s |
| Layout shift | 0 | 0 | 0 |

<img src="docs/images/lighthouse.jpg" alt="Lighthouse report: performance 98, accessibility 100, best practices 100, SEO 100" width="80%">

The test ran on a laptop against a local server, so that the network doesn't change the result. On the live site, the score also depends on how far away the test computer is. A hot or busy computer lowers the first column.

- **Movement:** scrolling through the whole page stays at 60 frames per second on a laptop.
- **Contrast:** every text on the photo has at least 5.6:1, measured with the lamp in different places. The rule asks for 4.5:1.
- **Tests:** 43 browser tests and 17 unit tests cover the scenes, forms, menus, page changes, screen sizes and reduced motion.

## 💻 Run it locally

You need Node 24 and pnpm.

```bash
git clone https://github.com/P-Khodadust/lumen.git
cd lumen
pnpm install
pnpm dev --port 3100
```

Open http://localhost:3100. That's all for the page and the blog. The editor needs a Sanity project, which is free:

```bash
cp .env.example .env.local
pnpm sanity login
pnpm sanity projects create "Lumen" --dataset=production --dataset-visibility=public
# Put the project ID into .env.local, then:
pnpm sanity cors add http://localhost:3100 --credentials
pnpm sanity exec scripts/seed-sanity.ts --with-user-token
```

The last command fills the project with the texts from the code. It never overwrites a document that is already there.

| Variable | Needed for | Default |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Texts from Sanity and the editor | Empty: texts from the code |
| `NEXT_PUBLIC_SANITY_DATASET` | The dataset in that project | `production` |

Neither is a secret. The site only reads published texts, and editing needs a Sanity login.

| Check | Command |
|---|---|
| Types and code style | `pnpm typecheck && pnpm lint` |
| Unit tests | `pnpm test` |
| Browser tests, on a production build | `pnpm test:e2e` |
| Pictures and recording for this page | `node scripts/capture-media.ts` |

The browser tests use the installed Chrome and need a graphics chip for the light.

## 🚀 Deploy

1. Import the repository in [Vercel](https://vercel.com/new).
2. Add the two variables from the table above, if you use Sanity.
3. Deploy, then allow the editor on the new address: `pnpm sanity cors add https://your-address --credentials`.

## ⚠️ Known limits

- The sign-up and newsletter forms check the address and say thank you, but send nothing. They need an email service first.
- Going back with the browser's button changes the page without the animation. Browsers restore the scroll position there, and an animation would get in the way.
- Changes in Sanity show up after about a minute, not at once.

## 🔭 What I'd do next

- Connect the forms to an email service.
- Show drafts from Sanity on the page before they are published.
- Let visitors upload their own photo and move a light over it.

## 📄 Credits and license

The photos are rendered from free 3D models by [Poly Haven](https://polyhaven.com) (CC0). The typeface is [Mona Sans](https://github.com/github/mona-sans) by GitHub ([OFL](src/fonts/OFL.txt)). Icons are from [Lucide](https://lucide.dev).

The code is under the [MIT license](LICENSE).
