export interface CurlingState {
  stones: { x: number; y: number }[];
  moving: { x: number; y: number } | null;
  aim: { dx: number; dy: number; power: number } | null;
}

export interface TightropeState {
  angle: number;
  gust: number;
  elapsedMs: number;
  fallen: boolean;
}

export interface ArcheryState {
  aim: { x: number; y: number };
  wind: { x: number; y: number };
  hits: { x: number; y: number }[];
  drawing: boolean;
}

export interface SkiState {
  phase: 'ready' | 'inrun' | 'flight' | 'landed';
  x: number;
  y: number;
  angle: number;
  distanceM: number;
}

export interface SliceState {
  polygon: { x: number; y: number }[];
  depth: number;
  cut: { x1: number; y1: number; x2: number; y2: number } | null;
  errorBp: number | null;
}
