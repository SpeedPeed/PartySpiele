import { audioContext } from './sound';

/** Mikrofon ohne automatische Pegel-Korrektur – sonst wären alle gleich laut. */
export function openMic(): Promise<MediaStream> {
  if (!navigator.mediaDevices) return Promise.reject(new Error('Kein Mikrofon verfügbar'));
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
}

export const closeMic = (s: MediaStream) => s.getTracks().forEach((t) => t.stop());

/** Dreht die Aufnahme um und hebt leise Aufnahmen auf volle Lautstärke an. */
export function reversed(buf: AudioBuffer): AudioBuffer {
  const out = audioContext()!.createBuffer(1, buf.length, buf.sampleRate);
  const src = buf.getChannelData(0);
  const dst = out.getChannelData(0);
  let peak = 0.01;
  for (const v of src) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < src.length; i++) dst[i] = (src[src.length - 1 - i] / peak) * 0.95;
  return out;
}

/** Spielt einen Clip ab; ein laufender Clip wird vorher gestoppt. */
let playing: AudioBufferSourceNode | null = null;
export function stopClip() {
  playing?.stop();
  playing = null;
}
export function playClip(buf: AudioBuffer) {
  const a = audioContext();
  if (!a) return;
  stopClip();
  playing = a.createBufferSource();
  playing.buffer = buf;
  playing.connect(a.destination);
  playing.start();
}
