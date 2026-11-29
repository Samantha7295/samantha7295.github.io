import logoUrl from '../assets/waterloo-quant-club.png';
import { pixelMode } from '../theme/pixel-theme';

/** Centre the actual club mark and snap its white lines onto a small pixel grid. */
export function createQuantClubLogo(): HTMLImageElement {
  const logo = document.createElement('img');
  logo.alt = '';
  logo.className = 'quant-club-logo';
  logo.width = 40; logo.height = 40;
  if (pixelMode) logo.onload = () => {
    const source = document.createElement('canvas');
    source.width = logo.naturalWidth; source.height = logo.naturalHeight;
    const sourceContext = source.getContext('2d')!;
    sourceContext.drawImage(logo, 0, 0);
    const pixels = sourceContext.getImageData(0, 0, source.width, source.height).data;
    let left = source.width, top = source.height, right = 0, bottom = 0;
    for (let y = 0; y < source.height; y++) for (let x = 0; x < source.width; x++) {
      const i = (y * source.width + x) * 4;
      if (pixels[i] < 150 || pixels[i + 3] < 128) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    if (right < left || bottom < top) return;
    const canvas = document.createElement('canvas');
    canvas.width = 24; canvas.height = 24;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#181a1b'; context.fillRect(0, 0, 24, 24);
    const width = right - left + 1, height = bottom - top + 1;
    const scale = 20 / Math.max(width, height);
    context.drawImage(source, left, top, width, height,
      (24 - width * scale) / 2, (24 - height * scale) / 2, width * scale, height * scale);
    const output = context.getImageData(0, 0, 24, 24);
    for (let i = 0; i < output.data.length; i += 4) {
      const light = output.data[i] > 95;
      output.data[i] = light ? 255 : 24;
      output.data[i + 1] = light ? 245 : 26;
      output.data[i + 2] = light ? 222 : 27;
      output.data[i + 3] = 255;
    }
    context.putImageData(output, 0, 0);
    logo.onload = null;
    logo.src = canvas.toDataURL();
  };
  logo.src = logoUrl;
  return logo;
}
