# Little Ears Learning Cards

[简体中文](README.md) | [English](README.en.md)

An interactive recognition-card app designed for toddlers around 18 to 24 months old. Children can tap a card to watch a 2D animation and hear a three-part lesson: the item's name, its sound or defining visual characteristic, and a gentle bite-sized fact. Cards can also be changed with a horizontal swipe.

[Try the live site](https://little-ears-learning-20260802.mobinkhan48927.chatgpt.site/)

![Little Ears Learning Cards preview](public/og-2d.png)

## Features

- 78 learning cards across animals, vehicles, fruits, and dinosaurs
- Three-stage audio lessons: name, sound or characteristic, and a short fact
- Google Animated Noto Emoji, original dinosaur illustrations, and custom 2D scenes
- Tap-to-play lessons, swipe navigation, and previous/next controls
- Portrait-first mobile design with desktop and keyboard support
- Sound toggle, progress feedback, and large touch targets
- Reduced-motion fallback through `prefers-reduced-motion`

## How to Use

1. Choose Animals, Vehicles, Fruits, or Dinosaurs at the top of the page.
2. Tap a character or object to interact with it. Tap the name at the bottom to hear the name and a sound or description. Each of the 20 dinosaur cards has a distinct, imaginary call. Turn on lessons for a short story after the call.
3. Swipe horizontally from an empty part of the scene or use the arrow buttons to change cards.
4. Open the parent menu with the sliders at the top right to control sound, lessons, idle voice prompts, weather and lighting. Baby mode is on by default. It keeps the signature actions in the parent menu. Turning it off restores those buttons at the bottom of the scene.

### Playroom and orchard

Tap the gamepad at the top left to explore 14 activities. Listen for an animal or vehicle, play hide-and-seek, decorate a cake, hatch a dinosaur or help the bunny prepare a picnic. The listening, color and dinosaur quizzes start with two choices and add a third in round three.

Tap the speaker below the game to hear the clue again. When muted, tap the star in the same spot to see a pointing hand. The back arrow returns to the game list and then to your original card.

In baby mode, tap a fruit to pick it, tap it on the board for each preparation step, then tap the bunny or plate to serve it. Dragging, swiping, circling and holding still work. Opening the playroom preserves your orchard progress.

### Animal map

Tap 大地图 at the top left of the zoo to explore one island with all 21 animals. The duck and goose share a lily pond, the frog jumps between two lily pads, and the fish follows the river. Cross the wooden bridges to find the panda in the bamboo grove and the elephant and lion on the savanna.

- Drag to pan. Pinch, scroll or use the zoom buttons. Tap 全图 for the whole island or 近看 for a closer look. A keyboard also works with the arrow keys, plus, minus and Home.
- Tap an animal to see it respond and hear its name and sound. In a close view, tap nearby ground or water to invite it to move within its habitat. Tap 找动物 to jump to an animal from the catalog or tap its name at the bottom to listen again.
- Use the parent menu to pause roaming, change audio settings or choose lighting and weather. The back arrow or Escape returns to the original animal card.

### Zoo and Dinosaur Valley

The app opens in a full-screen zoo with 21 animals across a meadow, pond, savanna, bamboo grove, aquarium and open sky. The bird flies above the treetops even when you tap the hills below. Use the theme buttons at the top to switch to vehicles, fruit or Dinosaur Valley.

In both the zoo and the valley, each animal or dinosaur fits the screen and keeps its size as it moves, plays sounds and performs. Tap a destination to send it there. Tap the name at the bottom to bring it closer and hear it. You can also tap a dinosaur directly to hear it. Swipe or open the catalog to switch cards. Pausing exploration keeps manual interactions available. With reduced motion enabled, actions show a still pose.

Tap a zoo animal to cycle through four moves. The action button still replays its signature move. Tap the ball for a game of fetch, the box for a kitten playing hide-and-seek or the flower bud to have the elephant water it. The frog and butterfly land on the lily pad or flower you choose.

In the duck pond, tap the water to send the three ducklings there or tap the lotus to have them swim around it. Tap any duckling to cycle through swimming in formation, foraging, diving and splashing. Tap the name at the bottom to hear it and bring all three to the front of the pond.

Tap 拍翅戏水 to make all three ducklings splash. Tap 潜水抓鱼 to watch one duckling dive, surface with a little fish in its bill, and let the fish hop back into the pond. Each tap gives another duckling a turn.

The white goose follows the ducklings in the album. Tap the goose to cycle through drinking, preening, meeting a butterfly and spreading its wings. Tap the butterfly while it's perched or flying away to bring it back to the bill. The goose also drinks, preens and spreads its wings while exploring. Tap the water to guide it, its name to hear it honk, or 曲颈展翅 to play the wing display directly.

## Tech Stack

- Next.js 16, React 19, and TypeScript
- vinext, Vite, and a Cloudflare Workers-compatible build
- Tailwind CSS 4 plus custom CSS animation
- All 21 animals use original SVG artwork. The puppy and kitten walk across the card and turn at each end. The kitten bats yarn, stretches, and pounces at a butterfly. Other animals have their own movements, including the elephant spraying water and the fish blowing bubbles.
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
├── animalMotion.ts            # Gaits and expressions for 21 animals
├── animals/                   # SVG animal artwork, shared features, and joint animation
├── island/                    # Shared animal map, habitats, camera, and gestures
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
3. Draw new animals in `app/animals/` and register them in `AnimalArt.tsx`. Other categories can use illustrations or Lottie assets under `public/illustrations/` or `public/animations/noto/`.
4. Configure basic poses in `app/animalMotion.ts`, habitats and zoo actions in `app/zoo/motion.ts`, and zoo props in `app/zoo/effects.ts`. Dinosaur artwork mappings and rigs live in `app/dinosaurMotion.ts`, with actions and props in `app/valley/motion.ts` and `app/valley/effects.ts`. Both themes share the controls in `app/valley/Explorer.tsx` and the animation clock in `app/valley/stage.ts`.
5. Test the card on portrait mobile, desktop, and reduced-motion settings.

The dinosaur calls and mouth movements ship with the project. To adjust the voices, edit the scores in `scripts/render-dinosaur-calls.py` and run `uv run scripts/render-dinosaur-calls.py` from the project root. Set each card's `storyStart` in seconds within the pause after the spoken story title.

## Deployment

The repository includes `.openai/hosting.json` for OpenAI Sites. Its current vinext setup also produces a Cloudflare Workers-compatible build.

## Assets and Licenses

The animal illustrations were drawn for this project. Some vehicle and fruit illustrations come from [Google Noto Emoji](https://github.com/googlefonts/noto-emoji), with animations from [Google Animated Noto Emoji](https://googlefonts.github.io/noto-emoji-animation/). The excavator illustration comes from Wikimedia Commons / Openclipart, and the dinosaur illustrations were created for this project with OpenAI's image generation tool. Third-party assets retain their respective Apache License 2.0, CC BY 4.0, or CC0 1.0 terms. See the in-app credits page and the license files under `public/illustrations/` for details.
