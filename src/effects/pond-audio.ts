import rippleUrl from '../assets/pond-ripple.wav';
import { createPorchBoundary } from './porch-boundary';

/** Water clicks play at 42% of the source level; UI and wooden porch clicks stay separate. */
export function createPondAudio(notebook: HTMLDialogElement): () => void {
  const bytes = fetch(rippleUrl).then(response => response.ok ? response.arrayBuffer() : null).catch(() => null);
  const porch = createPorchBoundary();
  let context: AudioContext | undefined;
  let decoded: Promise<AudioBuffer | null> | undefined;
  let latestClick = 0;
  let disposed = false;
  const voices = new Map<AudioBufferSourceNode, GainNode>();

  async function click(event: MouseEvent): Promise<void> {
    if (notebook.open || document.hidden) return;
    if (event.target instanceof Element && event.target.closest('button, a, dialog, input, select, textarea')) return;
    const water = porch.constrain(event.clientX, event.clientY, 0);
    if (water.x !== event.clientX || water.y !== event.clientY) return;
    const request = ++latestClick;
    try {
      context ??= new AudioContext();
      const ready = context.resume();
      decoded ??= bytes.then(data => data ? context!.decodeAudioData(data) : null).catch(() => null);
      const sound = await decoded;
      await ready;
      if (!sound || disposed || document.hidden || notebook.open || request !== latestClick) return;
      const now = context.currentTime;
      // Crossfade rapid splashes instead of stacking them into a loud burst.
      voices.forEach((gain, voice) => {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0, now + .025);
        voice.stop(now + .03);
      });
      const voice = context.createBufferSource();
      const volume = context.createGain();
      voice.buffer = sound;
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(.42, now + .005);
      voice.connect(volume).connect(context.destination);
      voices.set(voice, volume);
      voice.onended = () => { voices.delete(voice); voice.disconnect(); volume.disconnect(); };
      voice.start();
    } catch { /* Audio availability must not affect pond interaction. */ }
  }
  function resize(): void { porch.invalidate(); }
  function visibility(): void {
    if (document.hidden) { latestClick++; voices.forEach((_, voice) => voice.stop()); }
  }
  window.addEventListener('click', click);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', visibility);
  return () => {
    disposed = true;
    window.removeEventListener('click', click);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibility);
    voices.forEach((_, voice) => voice.stop());
    void context?.close();
  };
}
