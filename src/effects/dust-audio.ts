import dustUrl from '../assets/fairy-dust.wav';
import { createDustGesture } from './dust-gesture';

/** Sustain fairy chimes during energetic gestures without overlapping voices. */
export function createDustAudio(): () => void {
  const gesture = createDustGesture();
  const bytes = fetch(dustUrl).then(response => response.ok ? response.arrayBuffer() : null).catch(() => null);
  let context: AudioContext | undefined;
  let decoded: Promise<AudioBuffer | null> | undefined;
  let source: AudioBufferSourceNode | undefined;
  let disposed = false;
  let pending = false;
  let lastGesture = -Infinity;

  function unlock(): void {
    if (disposed) return;
    context ??= new AudioContext();
    void context.resume().catch(() => {});
    decoded ??= bytes.then(data => data ? context!.decodeAudioData(data) : null).catch(() => null);
  }
  async function play(): Promise<void> {
    if (disposed || source || pending || !context || context.state !== 'running' || !decoded) return;
    pending = true;
    try {
      const sound = await decoded;
      if (!sound || disposed || document.hidden || context.state !== 'running'
        || performance.now() - lastGesture > 800) return;
      const voice = context.createBufferSource();
      const volume = context.createGain();
      voice.buffer = sound;
      volume.gain.value = .32;
      voice.connect(volume).connect(context.destination);
      source = voice;
      voice.onended = () => {
        if (source === voice) source = undefined;
        voice.disconnect(); volume.disconnect();
        if (!disposed && performance.now() - lastGesture <= 800) void play();
      };
      voice.start();
    } finally { pending = false; }
  }
  function move(event: PointerEvent): void {
    if (document.hidden || event.pointerType === 'touch') return;
    if (!gesture.move(event.clientX, event.clientY, event.timeStamp)) return;
    // Browsers require a click/key activation before audio. Do not queue stale gestures.
    if (!context || context.state !== 'running') return;
    lastGesture = performance.now();
    void play();
  }
  function reset(): void {
    gesture.reset();
    lastGesture = -Infinity;
    if (document.hidden) source?.stop();
  }
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('blur', reset);
  document.documentElement.addEventListener('pointerleave', reset);
  document.addEventListener('visibilitychange', reset);
  return () => {
    disposed = true;
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('blur', reset);
    document.documentElement.removeEventListener('pointerleave', reset);
    document.removeEventListener('visibilitychange', reset);
    source?.stop();
    void context?.close();
  };
}
