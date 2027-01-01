export const LESSON_PREFERENCE_KEY = "little-ears-lesson-audio";
export const MUTE_KEY = "little-ears-muted";

// A browser can deny access to one storage area while the other still
// works. Even reading the property on window can throw a SecurityError.
export function loadAudioPreferences(host: Pick<Window, "localStorage" | "sessionStorage">) {
  function enabled(source: keyof typeof host, key: string) {
    try { return host[source].getItem(key) === "on"; }
    catch { return false; }
  }
  return {
    lessonOn: enabled("localStorage", LESSON_PREFERENCE_KEY),
    speakerOn: !enabled("sessionStorage", MUTE_KEY),
  };
}
