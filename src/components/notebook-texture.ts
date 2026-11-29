/** A worn cloth cover with stepped edges and clustered pixels, beneath live lettering. */
export function createNotebookTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'notebook-texture';
  canvas.width = 48; canvas.height = 68;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  const ink = ['#3a5039','#4b6243','#5c704c','#71835a','#8a9666'];
  for (let y = 0; y < 67; y++) {
    const nick = [0,1,0,0,0,1,0,0,0,0,0][Math.floor(y / 3) % 11];
    ctx.fillStyle = '#30412f'; ctx.fillRect(1 + nick, y, 46 - nick, 1);
    for (let x = 2 + nick; x < 46; x++) {
      const noise = ((x * 37 + y * 73 + x * y * 11) % 101) / 101;
      let tone = 2 + (x < 17 && y < 23 ? 1 : 0) - (x > 35 || y > 52 ? 1 : 0);
      if (noise > .86) tone++; else if (noise < .12) tone--;
      ctx.fillStyle = ink[Math.max(0, Math.min(4, tone))];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#33482f'; ctx.fillRect(3, 2, 3, 60);
  ctx.fillStyle = '#8c9765'; ctx.fillRect(6, 3, 1, 57);
  ctx.fillStyle = '#a2a777';
  for (const y of [11,28,47,57]) ctx.fillRect(4,y,2,1);
  // Broken edge highlights and wear rather than a continuous ornamental frame.
  for (const [x,y,w] of [[7,1,14],[24,1,10],[39,2,5],[2,5,1],[2,18,1],[43,59,2],[38,61,4]]) {
    ctx.fillStyle = '#a0aa79'; ctx.fillRect(x,y,w,1);
  }
  for (let x = 5; x < 46; x++) {
    const y = x > 40 ? 63 : 64;
    ctx.fillStyle = x % 5 ? '#d6c59e' : '#aa9571'; ctx.fillRect(x,y,1,2);
    ctx.fillStyle = '#344831'; ctx.fillRect(x,y+2,1,1);
  }
  return canvas;
}
