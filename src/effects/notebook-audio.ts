import clickUrl from '../assets/notebook-click.wav';

/** Local click audio; the audio context is unlocked only by a user activation. */
export function createNotebookAudio(...roots: HTMLElement[]): () => void {
  const audioBytes = fetch(clickUrl).then(response => {
    if (!response.ok) throw new Error('Click audio unavailable');
    return response.arrayBuffer();
  }).catch(() => null);
  let context: AudioContext | undefined;
  let buffer: Promise<AudioBuffer | null> | undefined;
  let disposed = false;
  const voices = new Set<AudioBufferSourceNode>();

  async function click(event: MouseEvent): Promise<void> {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest(
      '.notebook-cover, .notebook-tabs button, .notebook-close, .shelf-book',
    )) return;
    try {
      context ??= new AudioContext();
      const ready = context.resume();
      buffer ??= audioBytes.then(bytes => bytes ? context!.decodeAudioData(bytes) : null).catch(() => null);
      const decoded = await buffer;
      await ready;
      if (!decoded || disposed) return;
      // Keep rapid clicks responsive while bounding overlapping playback.
      if (voices.size >= 4) voices.values().next().value?.stop();
      const source = context.createBufferSource();
      const volume = context.createGain();
      source.buffer = decoded;
      volume.gain.value = .5;
      source.connect(volume).connect(context.destination);
      voices.add(source);
      source.onended = () => { voices.delete(source); source.disconnect(); volume.disconnect(); };
      source.start();
    } catch { /* Unavailable or blocked audio must never prevent navigation. */ }
  }
  roots.forEach(root => root.addEventListener('click', click));
  return () => {
    disposed = true;
    roots.forEach(root => root.removeEventListener('click', click));
    voices.forEach(voice => voice.stop());
    void context?.close();
  };
}
