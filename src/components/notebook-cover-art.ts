import coverUrl from '../assets/pixel-notebook.svg';

/** Render the cover and lettering together so they share the pond's chunky pixel scale. */
export function createNotebookCoverArt(): HTMLImageElement {
  const art = document.createElement('img');
  art.className = 'notebook-cover-art';
  art.alt = '';
  art.setAttribute('aria-hidden', 'true');
  art.onload = () => {
    art.onload = null;
    void document.fonts.ready.then(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 40; canvas.height = 56;
      const context = canvas.getContext('2d')!;
      context.imageSmoothingEnabled = false;
      context.drawImage(art, 0, 0, 40, 56);
      context.textAlign = 'center';
      context.fillStyle = '#fff0c4';
      context.font = '7px "Pond Pixel", monospace';
      context.fillText("sam’s", 22, 25, 22);
      context.fillText('notebook', 22, 31, 22);
      context.fillStyle = '#f2d49a';
      context.font = '5px "Pond Pixel", monospace';
      ['experience', 'hobbies', 'contact me'].forEach((label, i) => context.fillText(label, 22, 35 + i * 3, 22));
      // Quantize font antialiasing to the same warm inks as the cover.
      const pixels = context.getImageData(0, 0, 40, 56);
      for (let y = 20; y < 42; y++) for (let x = 12; x < 32; x++) {
        const i = (y * 40 + x) * 4;
        const isText = pixels.data[i] > 140;
        const color = isText ? (y < 32 ? [255,240,196] : [242,212,154]) : [64,89,69];
        pixels.data[i] = color[0]; pixels.data[i+1] = color[1]; pixels.data[i+2] = color[2];
      }
      context.putImageData(pixels, 0, 0);
      art.src = canvas.toDataURL();
    });
  };
  art.src = coverUrl;
  return art;
}
