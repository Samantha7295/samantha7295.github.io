import type { ContactKind } from './contact-stickers';
import { pixelMode } from '../theme/pixel-theme';

/** Uneven pen curls with a small self-crossing loop, drawn on a fine pixel grid. */
function drawArrow(arrow: HTMLCanvasElement, width: number, height: number): void {
  const scale = pixelMode ? 2 / 3 : Math.min(devicePixelRatio || 1, 2);
  arrow.width = Math.ceil(width * scale);
  arrow.height = Math.ceil(height * scale);
  const context = arrow.getContext('2d');
  if (!context) return;
  const ctx = context;
  ctx.setTransform(scale, 0, 0, scale * height / 40, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const kind = arrow.dataset.contactArrow as ContactKind;
  const colours = { email: '#9b6172', linkedin: '#7e83ae', github: '#789b8c' };
  const end = width - 7;
  const x = (fraction: number): number => 3 + (end - 3) * fraction;
  const mirror = kind === 'linkedin';
  const y = (value: number): number => mirror ? 42 - value : value;
  ctx.strokeStyle = colours[kind];
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(3, y(25));
  if (width >= 90) {
    // An easy swoop, one loose loop, then a different flourish into the arrowhead.
    // Irregular spacing and curvature avoid the appearance of a repeated sine wave.
    ctx.bezierCurveTo(x(.07), y(16), x(.13), y(32), x(.21), y(25));
    ctx.bezierCurveTo(x(.29), y(18), x(.32), y(8), x(.40), y(12));
    ctx.bezierCurveTo(x(.49), y(16), x(.45), y(31), x(.38), y(27));
    ctx.bezierCurveTo(x(.30), y(23), x(.43), y(16), x(.54), y(23));
    ctx.bezierCurveTo(x(.63), y(30), x(.65), y(37), x(.73), y(31));
    ctx.bezierCurveTo(x(.81), y(25), x(.87), y(16), end, y(23));
  } else {
    ctx.bezierCurveTo(x(.17), y(13), x(.32), y(12), x(.41), y(23));
    ctx.bezierCurveTo(x(.52), y(35), x(.68), y(31), x(.73), y(22));
    ctx.bezierCurveTo(x(.79), y(15), x(.90), y(19), end, y(23));
  }
  ctx.stroke();
  const tangent = Math.atan2(mirror ? -7 : 7, (end - 3) * .13);
  ctx.save();
  ctx.translate(end, y(23));
  ctx.rotate(tangent);
  ctx.beginPath();
  ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-2, -2, 0, 0); ctx.quadraticCurveTo(-2, 2, -6, 4);
  ctx.stroke();
  ctx.restore();

  function star(cx: number, cy: number, colour: string, small = false): void {
    const unit = small ? 1.5 : 2;
    ctx.fillStyle = colour;
    ctx.fillRect(cx - unit / 2, cy - unit * 2, unit, unit * 4);
    ctx.fillRect(cx - unit * 2, cy - unit / 2, unit * 4, unit);
    if (!small) ctx.fillRect(cx - unit, cy - unit, unit * 2, unit * 2);
  }
  star(x(.14), 6, '#e4b75b', width < 65);
  if (width >= 65) star(x(.80), 36, kind === 'github' ? '#cb8292' : '#b9bce7', true);
}

export function createContactArrow(kind: ContactKind): HTMLCanvasElement {
  const arrow = document.createElement('canvas');
  arrow.classList.add('contact-doodle');
  arrow.dataset.contactArrow = kind;
  arrow.setAttribute('aria-hidden', 'true');
  drawArrow(arrow, 160, 40);
  return arrow;
}

/** Redraw at the actual gap width; page-turn snapshots copy the canvas pixels. */
export function fitContactArrows(root: HTMLElement): void {
  root.querySelectorAll<HTMLCanvasElement>('.contact-doodle').forEach(arrow => {
    if (arrow.clientWidth > 0) drawArrow(arrow, Math.max(24, arrow.clientWidth), arrow.clientHeight || 40);
  });
}
