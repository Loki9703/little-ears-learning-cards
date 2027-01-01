import vinext from "vinext";
import { defineConfig } from "vite";
import hostingConfig from "./.openai/hosting.json";
import { sites } from "./build/sites-vite-plugin";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

const localBindingConfig = {
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    // Cache the static play scenes independently of the game logic. They stay
    // in the initial module graph, so opening a game needs no new script.
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              codeSplitting: {
                includeDependenciesRecursively: false,
                groups: [
                  { name: "play-art", test: /\/app\/play\/(?:(?:PicnicArt|Scenery)\.tsx|prompts\.json)$/ },
                  { name: "island-art", test: /\/app\/(?:island\/(?:scenery|GiftArt|KiteArt|RelayArt|touchAudio)|zoo\/paint)\.tsx?$/ },
                  { name: "island-motion", test: /\/app\/island\/(?:lights|night|nightPaint|railway|relay|post|world|places|wonders)\.ts$/ },
                  { name: "scene-motion", test: /\/app\/(?:dinosaurMotion|valley\/(?:motion|footfalls)|zoo\/(?:playPose|sheep))\.ts$/ },
                  // These illustrations and pose helpers form a leaf chunk.
                  // Keep it independent of the page's initialization order.
                  { name: "animal-art", test: /\/app\/(?:animalMotion|petGait|CatIllustration|DogIllustration|animals\/[^/]+|zoo\/framing)\.tsx?$/ },
                ],
              },
            },
          },
        },
      },
    },
    server: isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined,
    plugins: [
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        config: localBindingConfig,
      }),
    ],
  };
});
