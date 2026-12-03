export interface Block {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  mark: string;
  round?: boolean;
}

export function box(x: number, y: number, z: number, color: string, mark = '', w = 0.86, d = 0.86, h = 0.34): Block {
  return { x, y, z, color, mark, w, d, h };
}

export function tiles(n: number, draw: (i: number, x: number, y: number) => Block[]): Block[] {
  return Array.from({ length: n * n }, (_, i) => draw(i, i % n, Math.floor(i / n))).flat();
}

export interface SpatialGame {
  blocks: () => Block[];
  actions: () => string[];
  play: (key: string) => void;
  won: () => boolean;
  lost?: () => boolean;
  info: () => string;
  actionColor?: (key: string) => string;
  animate?: boolean;
}
