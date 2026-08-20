import chimeUrl from "../assets/sounds/chime.wav";
import alertUrl from "../assets/sounds/alert.wav";

let enabled = true;

export function setSoundEnabled(value: boolean) {
  enabled = value;
}

function play(url: string) {
  if (!enabled) return;
  const audio = new Audio(url);
  audio.volume = 0.5;
  audio.play().catch(() => {});
}

export function playChime() {
  play(chimeUrl);
}

export function playAlert() {
  play(alertUrl);
}
