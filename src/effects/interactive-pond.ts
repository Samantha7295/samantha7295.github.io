import { pixelMode, pixelSize, pixelArtwork } from '../theme/pixel-theme';
import paintingUrl from '../assets/pond-water.png';
import { pondFragmentShader, pondVertexShader } from './pond-shaders';

type Disturbance = { x: number; y: number; born: number };

/** Distort the original painting rather than replacing its painted detail. */
export function createInteractivePond(waterBodies: Float32Array): { canvas: HTMLCanvasElement; destroy: () => void } {
  const canvas = document.createElement('canvas');
  canvas.className = 'interactive-pond';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  const noop = { canvas, destroy: () => canvas.remove() };
  if (!gl) return noop;

  const shaders: WebGLShader[] = [];
  const compile = (type: number, source: string): WebGLShader => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Could not allocate pond shader');
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? 'Pond shader failed');
    }
    return shader;
  };
  const program = gl.createProgram();
  if (!program) return noop;
  try {
    gl.attachShader(program, compile(gl.VERTEX_SHADER, pondVertexShader));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, pondFragmentShader));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Pond program failed');
  } catch (error) {
    console.warn('Using static pond background:', error);
    shaders.forEach(shader => gl.deleteShader(shader));
    gl.deleteProgram(program);
    return noop;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pixelMode ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, pixelMode ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const locations = { size: uniform('u_size'), image: uniform('u_image'), time: uniform('u_time'),
    motion: uniform('u_motion'), wake: uniform('u_wake[0]'), ripples: uniform('u_ripples[0]'), plants: uniform('u_plants[0]'), pixel: uniform('u_pixel'), reading: uniform('u_reading') };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const wake: Disturbance[] = [];
  const ripples: Disturbance[] = [];
  const wakeData = new Float32Array(24 * 3);
  const rippleData = new Float32Array(8 * 3);
  const image = new Image();
  let frame = 0;
  let ready = false;
  let disposed = false;
  let lastEmission = 0;

  function resize(): void {
    const scale = pixelMode ? 1 / pixelSize : Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    const reading = document.querySelector('.introduction')?.getBoundingClientRect();
    if (reading) gl!.uniform4f(locations.reading,
      (reading.left + reading.width / 2) / innerWidth,
      (reading.top + reading.height / 2) / innerHeight,
      (reading.width / 2 + 60) / innerWidth,
      (reading.height / 2 + 85) / innerHeight);
  }
  function pack(items: Disturbance[], data: Float32Array, now: number): void {
    for (let i = 0; i < data.length / 3; i++) {
      const item = items[i];
      data[i*3] = item?.x ?? 0;
      data[i*3+1] = item?.y ?? 0;
      data[i*3+2] = item ? (now - item.born) / 1000 : -10;
    }
  }
  function draw(now: number): void {
    frame = 0;
    if (!ready || disposed || document.hidden) return;
    pack(wake, wakeData, now);
    pack(ripples, rippleData, now);
    gl!.uniform2f(locations.size, innerWidth, innerHeight);
    gl!.uniform2f(locations.image, image.naturalWidth, image.naturalHeight);
    gl!.uniform1f(locations.time, now / 1000);
    gl!.uniform1f(locations.motion, motion.matches ? 0 : 1);
    gl!.uniform1f(locations.pixel, pixelMode ? 1 : 0);
    gl!.uniform3fv(locations.wake, wakeData);
    gl!.uniform3fv(locations.ripples, rippleData);
    gl!.uniform4fv(locations.plants, waterBodies);
    gl!.drawArrays(gl!.TRIANGLES, 0, 6);
    canvas.classList.add('is-ready');
    if (!motion.matches) frame = requestAnimationFrame(draw);
  }
  function restart(): void {
    cancelAnimationFrame(frame);
    if (motion.matches) { wake.length = 0; ripples.length = 0; }
    if (ready && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function move(event: PointerEvent): void {
    const now = performance.now();
    if (motion.matches || now-lastEmission < 35) return;
    wake.unshift({ x: event.clientX/innerWidth, y: event.clientY/innerHeight, born: now });
    wake.length = Math.min(wake.length,24);
    lastEmission = now;
  }
  function click(event: MouseEvent): void {
    if (motion.matches) return;
    const now = performance.now();
    for (let i=0; i<3; i++) ripples.unshift({
      x: event.clientX/innerWidth, y: event.clientY/innerHeight, born: now+i*280,
    });
    ripples.length = Math.min(ripples.length,8);
  }
  function onResize(): void { resize(); restart(); }
  image.onload = () => {
    if (disposed) return;
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGB, gl!.RGB, gl!.UNSIGNED_BYTE, pixelMode ? pixelArtwork(image, 480) : image);
    ready = true;
    resize();
    restart();
  };
  image.src = paintingUrl;
  void document.fonts.ready.then(() => { if (!disposed) onResize(); });
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('click', click);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', restart);
  motion.addEventListener('change', restart);

  return { canvas, destroy() {
    disposed = true;
    cancelAnimationFrame(frame);
    image.onload = null;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('click', click);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', restart);
    motion.removeEventListener('change', restart);
    gl!.deleteBuffer(buffer);
    gl!.deleteTexture(texture);
    shaders.forEach(shader => gl!.deleteShader(shader));
    gl!.deleteProgram(program);
    canvas.remove();
  } };
}
