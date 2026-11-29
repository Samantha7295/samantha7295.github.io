/** Weathered overhead planks with a shaded fascia, grain, knots and wet supports. */
export function createPixelPorch(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'dock-art';
  canvas.width = 160; canvas.height = 112;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  let seed = 43;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const rect = (color: string, x: number, y: number, w: number, h = 1) => {
    ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  };
  // Warm lower timber faces and a soft brown shadow anchor the porch above the pond.
  rect('#49332270', 36, 92, 124, 5); rect('#49332230', 39, 97, 121, 2);
  rect('#65452e', 32, 82, 128, 10); rect('#91633d', 33, 83, 127, 3);
  rect('#d4ae70', 34, 83, 126); rect('#523622', 35, 91, 125, 2);
  for (let x = 35; x < 160; x += 5) {
    rect(random() > .5 ? '#785036' : '#a5784b', x, 87, 2, 4);
  }
  // Two short supports show their end grain and damp, darker undersides.
  for (const x of [40, 127]) {
    rect('#513823', x, 85, 10, 11); rect('#8e603c', x + 1, 84, 8, 9);
    rect('#e2bb7b', x + 2, 83, 7, 3); rect('#ba8b53', x + 3, 84, 4);
    rect('#624129', x + 1, 93, 9, 3);
  }
  ctx.save();
  ctx.beginPath(); ctx.moveTo(30,0); ctx.lineTo(160,0); ctx.lineTo(160,84);
  ctx.lineTo(39,84); ctx.lineTo(39,83); ctx.lineTo(35,83); ctx.lineTo(35,81);
  ctx.lineTo(32,81); ctx.lineTo(32,77); ctx.lineTo(30,77); ctx.lineTo(30,66);
  ctx.lineTo(31,66); ctx.lineTo(31,54); ctx.lineTo(30,54); ctx.closePath(); ctx.clip();
  const woods = ['#c39a62', '#ba8b55', '#d1a66a', '#bd8e57', '#c69b61'];
  for (let row = 0; row < 5; row++) {
    const y = row * 17;
    rect(woods[row], 0, y, 160, 17);
    rect('#9e7b55', 0, y + 13, 160, 3);
    // Short uneven seam segments give each board a worn, pixel-stepped edge.
    for (let x = 0; x < 160; x += 4) {
      const step = Math.floor(random() * 3) - 1;
      rect('#755d43', x, y + 16 + step, 4);
      rect(random() > .35 ? '#dbb986' : '#c09c6d', x, y + step, 3);
      if (random() > .6) rect('#806444', x + 1, y + 14 + step, 2);
    }
    // Grain follows the long direction of each board instead of random speckles.
    for (let stroke = 0; stroke < 32; stroke++) {
      const x = Math.floor(random() * 160), gy = y + 3 + Math.floor(random() * 10);
      const length = 8 + Math.floor(random() * 28);
      const color = ['#a68158','#c5a374','#b18d61'][Math.floor(random() * 3)];
      rect(color, x, gy, length);
      if (stroke % 3 === 0) rect(color, x + length, gy + 1, 4 + Math.floor(random() * 6));
    }
    const joint = row % 2 ? 111 : 49;
    for (let j = 2; j < 16; j += 3) {
      const offset = j % 2;
      rect('#705d46', joint + offset, y + j, 1, 3);
      rect('#d2ae7d', joint + offset + 1, y + j, 1, 2);
    }
    for (const nailX of [joint - 4, joint + 5]) {
      rect('#6d634e', nailX, y + 4, 2, 2); rect('#d5bd8e', nailX, y + 4, 1);
      rect('#6d634e', nailX, y + 12, 2, 2);
    }
    const knotX = [29, 83, 141, 59, 104][row];
    rect('#9c7951', knotX - 5, y + 7, 12);
    rect('#96714c', knotX - 3, y + 6, 8, 3);
    rect('#745c41', knotX, y + 7, 3);
    rect('#c6a275', knotX - 2, y + 9, 8);
  }
  // Light worn chips along the front lip and shaded end grain along the side.
  for (let i = 0; i < 30; i++) {
    const x = 35 + Math.floor(random() * 125), y = 80 + Math.floor(random() * 4);
    rect(['#e3bd79','#bd884c','#f0d18e'][i % 3], x, y, 1 + Math.floor(random() * 3));
  }
  for (let y = 1; y < 79; y += 3) {
    rect('#8c603b', 30, y, 2, 2);
    rect('#e9c98b', 32, y + 1, 1, 2);
  }
  // Soft, stepped canopy shadows preserve the underlying wood detail.
  ctx.globalAlpha = .12;
  for (const [x,y,w,h] of [[125,0,35,7],[141,7,19,8],[116,8,16,5],[148,15,12,9],[100,0,15,5]]) rect('#674125',x,y,w,h);
  // Pale yellow sunlight and warm brown shade collect in irregular clusters.
  for (let y = 0; y < 82; y += 2) for (let x = 0; x < 160; x += 2) {
    const patch = Math.sin(x * .09 + y * .17) + Math.sin(x * .21 - y * .13);
    if (patch > 1.1 && random() > .35) {
      ctx.globalAlpha = .18; rect('#ffe1a0', x, y, 2, 2);
    } else if (patch < -1.05 && random() > .25) {
      ctx.globalAlpha = .22; rect('#704529', x, y, 2, 2);
    }
  }
  ctx.restore();
  // Rotate by sampling individual source pixels: no smooth diagonal vector edges.
  const source = ctx.getImageData(0, 0, 160, 112);
  const output = ctx.createImageData(160, 112);
  const angle = 6 * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
  for (let y = 0; y < 112; y++) for (let x = 0; x < 160; x++) {
    const dx = (x - 160) / 1.08, dy = y / 1.08;
    const sourceX = Math.round(160 + dx * c + dy * s);
    const sy = Math.round(-dx * s + dy * c);
    if (sourceX < 0 || sy < 0 || sy >= 112) continue;
    // Continue the boards beyond the right edge instead of leaving a rotated gap.
    const sx = Math.min(sourceX, 159);
    const from = (sy * 160 + sx) * 4, to = (y * 160 + x) * 4;
    output.data.set(source.data.subarray(from, from + 4), to);
  }
  ctx.putImageData(output, 0, 0);
  return canvas;
}
