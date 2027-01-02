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

The games play the Mandarin recordings in `public/audio/play`. Edit `app/play/prompts.json`, install uv and FFmpeg, then run `uv run scripts/render-play-prompts.py glow` to rebuild the lantern and fireworks lines. Use a single cue ID or omit the prefix for all prompts. During production, edge-tts sends the text to the Xiaoxiao Mandarin voice service and caches the recordings locally. Commit the updated WAVs and `app/play/voiceVersions.json` together so browsers refresh only the recordings that changed.

Card names, features and lessons use the same speaker. Edit `app/cards/lines.json` or the orchard's `discovery` captions in `app/orchard/garden.ts`. Run `uv run scripts/render-play-prompts.py --cards duck apple` to render two cards, or omit the IDs to render all cards. Commit the updated recordings together with `app/cards/voiceVersions.json`. Animal calls, vehicle sounds and dinosaur calls are produced separately.

### Animal map

Tap 大地图 at the top left of the zoo to explore one island with all 21 animals. The duck and goose share a lily pond, the frog jumps between two lily pads, and the fish follows the river. Cross the wooden bridges to find the panda in the bamboo grove and the elephant and lion on the savanna.

To bookmark the island, append `#island` to the home URL. The back button at the top left returns to the zoo.

- Tap the animal portrait at the top to travel from the pond to the savanna, bamboo grove, farm and flower garden, then back to the pond. Tap 全图 to choose any of the five stops. Both bridges work in either direction.
- Drag to pan. Pinch, scroll or use the zoom buttons. Tap 近看 for a closer look. A keyboard also works with the arrow keys, plus, minus and Home.
- Tap a lotus to bring the duck and frog over, a flower bud to let the elephant water it, or the apple tree to pick an apple for the rabbit. The illustrated button at the bottom cycles through local stories. In baby mode a hand points out what to try after a short pause. You can turn off spoken hints separately.
- Tap the waterfall to launch a paper boat. Pop bubbles on the way under two bridges, or drag the map to take over the camera. Tap the sailboats for leaping dolphins and the beach umbrella for a little crab. Try tapping them again while they move.
- Tap an animal to see it respond and hear its name and sound. Tap its name at the bottom to listen again. In a close view, tap nearby ground or water to invite it over and bring the activity button back. Open 找一找 and select 找动物 to jump to an animal.
- Open 找一找 and choose 找玩法 to launch any of the 20 illustrated activities. A star marks each one you play in this browser. The tab shows your total. Scenes the animals start on their own leave no mark. Choose 戳泡泡 and tap bubbles one by one or swipe across the whole row starting on the first bubble. Use the big button for help. After three pops you can blow another set.
- Choose 画一画 to follow the demo and draw immediately. Tap 画好了 to return to the pond. In free play, dragging on open ground pans the map. To draw in a close view, hold an empty spot for about half a second first. A butterfly follows the bends in a trail of three or more nearby flowers. At night, light three fireflies to bring out the moon and stars. In snowy weather, draw a row of snowmen and tap one to start a wave. Tap water to blow bubbles and pop three in daylight to see a rainbow.
- Tap 送礼物 for a five-stop trip. Drag the gift to a friend or simply tap the animal. Tap the gift for a hint, then 帮我送 for help. Tap 下一份 to move on. At the end tap 收回信, then tap a stamp to hear and read that friend's reply. Six trips cover all 21 animals.
- Each handoff saves progress in this browser. Return to free play at any time and tap 继续送 to resume. Wearable gifts such as the swim ring and crown stay on display for this visit to the island.
- Animals sometimes play together on their own. Use the parent menu to pause roaming, change audio settings or choose lighting and weather. Muting survives a refresh or a change of games in the same tab. Switch from rain to sunshine to see a rainbow, or tap a sleeping animal at night to wake it up. The back arrow or Escape returns to the original animal card.

#### Light up the island and draw fireworks

Tap 放烟花 at the top right of the zoo or in the bottom row of the map. No stars are required. Tap the sky or a shape to send up a whistling rocket and hear it burst. Draw a line and lift your finger to launch your own design. Drawings are never saved. The back arrow returns you to the screen you came from.

1. Tap the red lantern above the pond or choose 点亮小岛 from 全图 or 找一找. Tap an animal or its star, or swipe across several friends in one stroke. Tap 帮我点 for help. With the field focused, press Space to light the next star.
2. A firework celebrates each completed area. Visit the next stop or tap 再玩一次 for another round. The browser remembers which of the 21 friends you have lit across all five stops, even when you replay an area. Leaving the game restores your lighting setting.
3. While lighting stars, you can tap 放烟花 at any time. Choose a heart, star, butterfly, bunny or flower. Tap the back arrow to resume lighting stars.

#### Island ball relay

1. Tap the ball at the top left. Tap an animal or its portrait to pass the ball. Swipe across several friends and lift your finger to pass to them in order. Tap the water for a splash. Select an animal on the map before starting to let it catch first.
2. Each area has a different ball. Tap the ball itself to pass to a friend still waiting for a turn. Tap the place name at the top right to visit another area. With the field focused, press Space to pass automatically, or use the arrow keys to pick a portrait and press Enter to pass.
3. After two friends catch the ball, tap 看接力 to watch the replay. Tap an area badge below to keep playing there. Get all 21 friends involved for the full 全岛接力. The browser saves only the order of first catches for this game.

#### Island treasure hunt and kite flying

1. Tap a chest on the island or choose 小岛寻宝 in the full map. Follow the picture or the spoken clue and tap the matching animal or landmark. Tap the picture to hear the clue again and return to the search area. Tap 提示 to highlight the answer, then 帮我找 for extra help.
2. Tap 下一条线索 after each find. Three gems open the chest. Find a fish kite by the pond, a lion on the savanna, a panda in the bamboo grove, a swallow at the farm and a butterfly in the flower garden.
3. Tap or drag to fly through three clouds and reveal a rainbow. The arrow keys and the 穿云朵 button work too. Tap 下一站 to start another hunt.
4. Open 找一找 to fly any kite in your collection or tap a kite with a chest to search that area. Each gem and kite saves in this browser independently from gifts, train rides and activity stamps. If local storage is unavailable, progress may be lost when you leave the island.

#### Rainbow train

1. Tap 开火车. Pick up to three friends on the map or in the catalog at the top right. An empty carriage invites a nearby animal, and tapping a seated friend lets it get off. Tap the engine to depart. It can pick a passenger for you.
2. Tap stars, draw a route or steer with the arrow keys. Tap several stars to queue stops, or use 去摘星 and 下一颗 to find the next one. Tap the engine for a whistle or a carriage to hear a name. Swap passengers with 换伙伴 and keep your stars.
3. Collect five stars and tap 拍合照. Each illustrated picture shows the passengers, order of stops, lighting and weather. Swipe or use the left and right arrow keys to turn the pages. Tap the animals to greet them, or take the same friends on another trip with 再开一圈. Open the album with the camera button at the station.

The trip and six latest pictures are saved in this browser, separately from gift deliveries. The game draws the pictures without accessing a camera. If storage is blocked, progress may be lost when leaving the map.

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

The dinosaur calls and mouth movements ship with the project. To adjust the calls, edit the scores in `scripts/render-dinosaur-calls.py` and run `uv run scripts/render-dinosaur-calls.py` from the project root. Record dinosaur names and stories separately so each story can play from the beginning after the call.

## Deployment

The repository includes `.openai/hosting.json` for OpenAI Sites. Its current vinext setup also produces a Cloudflare Workers-compatible build.

## Assets and Licenses

The animal illustrations were drawn for this project. Some vehicle and fruit illustrations come from [Google Noto Emoji](https://github.com/googlefonts/noto-emoji), with animations from [Google Animated Noto Emoji](https://googlefonts.github.io/noto-emoji-animation/). The excavator illustration comes from Wikimedia Commons / Openclipart, and the dinosaur illustrations were created for this project with OpenAI's image generation tool. Third-party assets retain their respective Apache License 2.0, CC BY 4.0, or CC0 1.0 terms. See the in-app credits page and the license files under `public/illustrations/` for details.
