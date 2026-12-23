import { useSyncExternalStore } from "react";
import { audioWasRunningBeforeGesture, getAudioPrefs, isAudioRunning, playSfx, setAudioPrefs, subscribeAudio, unlockAudio } from "@/game/sound";

function snap() {
  const p = getAudioPrefs();
  return `${p.sound ? 1 : 0}${p.ambience ? 1 : 0}${p.music ? 1 : 0}${isAudioRunning() ? 1 : 0}`;
}

export function SoundToggles() {
  const packed = useSyncExternalStore(subscribeAudio, snap, () => "1010");
  const sound = packed[0] === "1";
  const ambience = packed[1] === "1";
  const music = packed[2] === "1";
  return (
    <div className="flex flex-nowrap items-center justify-center gap-1.5 sm:gap-2">
      <button
        type="button"
        aria-label="Sound"
        aria-pressed={sound}
        className="min-h-11 whitespace-nowrap border border-line px-2 sm:px-3 font-display text-xs sm:text-sm text-parchment"
        onClick={() => {
          if (sound && !audioWasRunningBeforeGesture()) {
            unlockAudio(); // this press woke the music; keep Sound on
            return;
          }
          const next = !sound;
          setAudioPrefs({ sound: next, ambience: next ? ambience : false });
          if (next) playSfx("brass");
        }}
      >
        {sound ? "Sound: on" : "Sound: off"}
      </button>
      {sound ? (
        <>
          <button
            type="button"
            aria-label="Ambience"
            aria-pressed={ambience}
            className="min-h-11 whitespace-nowrap border border-line px-2 sm:px-3 font-display text-xs sm:text-sm text-parchment"
            onClick={() => {
              const next = !ambience;
              setAudioPrefs({ ambience: next });
              if (next) playSfx("brass");
            }}
          >
            {ambience ? "Ambience: on" : "Ambience: off"}
          </button>
          <button
            type="button"
            aria-label="Music"
            aria-pressed={music}
            className="min-h-11 whitespace-nowrap border border-line px-2 sm:px-3 font-display text-xs sm:text-sm text-parchment"
            onClick={() => {
              if (music && !audioWasRunningBeforeGesture()) {
                unlockAudio();
                return;
              }
              const next = !music;
              setAudioPrefs({ music: next });
              if (next) playSfx("brass");
            }}
          >
            {music ? "Music: on" : "Music: off"}
          </button>
        </>
      ) : null}
    </div>
  );
}
