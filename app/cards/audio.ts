import voiceVersions from "./voiceVersions.json";

const versions: Readonly<Record<string, string>> = voiceVersions;

// Spoken fruit descriptions share the effect slot with calls and engine sounds.
// Only files in the speech manifest need a new URL after a voice update.
export function cardAudio(path: string) {
  const version = versions[path];
  return version ? path + "?v=" + version : path;
}
