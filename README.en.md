# Little Ears Learning Cards

[简体中文](README.md) | [English](README.en.md)

An interactive recognition-card app designed for toddlers around 18 to 24 months old. Children can tap a card to watch a 2D animation and hear a three-part lesson: the item's name, its sound or defining visual characteristic, and a gentle bite-sized fact. Cards can also be changed with a horizontal swipe.

[Try the live site](https://little-ears-learning-20260802.mobinkhan48927.chatgpt.site/)

![Little Ears Learning Cards preview](public/og-2d.png)

## Features

- 77 learning cards across animals, vehicles, fruits, and dinosaurs
- Three-stage audio lessons: name, sound or characteristic, and a short fact
- Google Animated Noto Emoji, original dinosaur illustrations, and custom 2D scenes
- Tap-to-play lessons, swipe navigation, and previous/next controls
- Portrait-first mobile design with desktop and keyboard support
- Sound toggle, progress feedback, and large touch targets
- Reduced-motion fallback through `prefers-reduced-motion`

## How to Use

1. Choose Animals, Vehicles, Fruits, or Dinosaurs at the top of the page.
2. Tap the card to hear the complete three-stage lesson.
3. Swipe horizontally or use the arrow buttons to change cards.
4. Use the sound button in the top-right corner to mute or restore audio.

## Tech Stack

- Next.js 16, React 19, and TypeScript
- vinext, Vite, and a Cloudflare Workers-compatible build
- Tailwind CSS 4 plus custom CSS animation
- The puppy and kitten walk across the card on alternating paws and turn at each end. The kitten bats yarn, stretches, and pounces at a butterfly. The duck, cow, sheep, and elephant use articulated original artwork
- GSAP and `@gsap/react` for the dog and cat's ball, yarn, and butterfly props
- Lottie Web
- OpenAI Sites hosting configuration

## Local Development

Node.js `>=22.13.0` is required.

```bash
npm install
npm run dev
```

Open the local URL printed by the development server.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production preview server |
| `npm run lint` | Run ESLint |
| `npm test` | Build and run the project tests |

## Project Structure

```text
app/
├── page.tsx                    # Card data and primary interactions
├── AnimatedLearningScene.tsx  # 2D scenes and motion choreography
├── NotoLottieAnimation.tsx    # Lottie animation loader
├── AnimalIllustration.tsx     # Animal clock, joint rendering, and static fallback
├── animalMotion.ts            # Gaits, expressions, and rigs for 20 animals
├── useGsapAnimalTimeline.ts   # GSAP prop timelines for the dog and cat
├── globals.css                # Responsive layout and animation styles
└── credits/page.tsx           # Asset credits and licenses

public/
├── animations/noto/           # Animated Noto Emoji files
├── illustrations/             # 2D vector and dinosaur illustrations
└── audio/                     # Names, effects, and lesson narration
```

## Adding a Learning Card

1. Add the card data to the appropriate category in `app/page.tsx`.
2. Add the name, sound or characteristic, and lesson audio under `public/audio/`.
3. Add the illustration or Lottie asset under `public/illustrations/` or `public/animations/noto/`.
4. Add simple looping motion in `app/globals.css`; add synchronized character, prop, and effect choreography in `app/useGsapAnimalTimeline.ts`.
5. Test the card on portrait mobile, desktop, and reduced-motion settings.

## Deployment

The repository includes `.openai/hosting.json` for OpenAI Sites. Its current vinext setup also produces a Cloudflare Workers-compatible build.

## Assets and Licenses

Most illustrations come from [Google Noto Emoji](https://github.com/googlefonts/noto-emoji), while animated assets come from [Google Animated Noto Emoji](https://googlefonts.github.io/noto-emoji-animation/). The excavator illustration comes from Wikimedia Commons / Openclipart, and the dinosaur illustrations were created for this project with OpenAI's image generation tool. Third-party assets retain their respective Apache License 2.0, CC BY 4.0, or CC0 1.0 terms. See the in-app credits page and the license files under `public/illustrations/` for details.
