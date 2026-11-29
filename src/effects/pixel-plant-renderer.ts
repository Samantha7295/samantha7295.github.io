import { pixelSize } from '../theme/pixel-theme';

type Stamp = { low: HTMLCanvasElement; high: HTMLCanvasElement; ctx: CanvasRenderingContext2D };

/** Pixelate the artwork locally, then translate the complete image at display resolution. */
export function createPixelPlantRenderer() {
  const stamps = new Map<number, Stamp>();
  const grid = pixelSize * .8;
  return {
    reset() { stamps.clear(); },
    begin(id: number, extent: number): CanvasRenderingContext2D {
      const side = Math.ceil(extent / grid);
      let stamp = stamps.get(id);
      if (!stamp || stamp.low.width !== side) {
        const low = document.createElement('canvas'), high = document.createElement('canvas');
        low.width = low.height = side;
        const ctx = low.getContext('2d')!;
        stamp = { low, high, ctx }; stamps.set(id, stamp);
      }
      stamp.ctx.setTransform(1,0,0,1,0,0);
      stamp.ctx.clearRect(0,0,side,side);
      stamp.ctx.setTransform(1/grid,0,0,1/grid,side/2,side/2);
      stamp.ctx.imageSmoothingEnabled = false;
      return stamp.ctx;
    },
    draw(target: CanvasRenderingContext2D, id: number, x: number, y: number): void {
      const stamp = stamps.get(id)!;
      const scale = Math.min(devicePixelRatio || 1, 2);
      const side = Math.round(stamp.low.width * grid * scale);
      if (stamp.high.width !== side) stamp.high.width = stamp.high.height = side;
      const ctx = stamp.high.getContext('2d')!;
      ctx.clearRect(0,0,side,side);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(stamp.low,0,0,side,side);
      // The pixel texture is already baked; interpolation only smooths its subpixel travel.
      target.imageSmoothingEnabled = true;
      target.drawImage(stamp.high,x-side/scale/2,y-side/scale/2,side/scale,side/scale);
    },
  };
}
