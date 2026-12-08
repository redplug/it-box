import { box, type SpatialGame } from '../engine-shared';

type Passenger = { start: number; dest: number };
const passengers: Passenger[] = [
  { start: 0, dest: 3 },
  { start: 0, dest: 2 },
  { start: 1, dest: 4 },
  { start: 2, dest: 0 },
  { start: 4, dest: 1 },
];
const capacity = 2;
const initial = { floor: 0, onboard: 0, done: 0 };
const key = (s: typeof initial) => `${s.floor},${s.onboard},${s.done}`;
function shortestMoves() {
  const queue: [typeof initial, number][] = [[initial, 0]],
    distances = new Map([[key(initial), 0]]);
  while (queue.length) {
    const [state, depth] = queue.shift()!;
    if (depth !== distances.get(key(state))) continue;
    if (state.done === 31 && state.onboard === 0) return depth;
    const opened = { ...state };
    for (let p = 0; p < passengers.length; p++)
      if (opened.onboard & (1 << p) && passengers[p].dest === state.floor) {
        opened.onboard &= ~(1 << p);
        opened.done |= 1 << p;
      }
    for (let p = 0; p < passengers.length && bitCount(opened.onboard) < capacity; p++)
      if (!(opened.done & (1 << p)) && !(opened.onboard & (1 << p)) && passengers[p].start === state.floor)
        opened.onboard |= 1 << p;
    const openedKey = key(opened);
    if (depth < (distances.get(openedKey) ?? Infinity)) {
      distances.set(openedKey, depth);
      queue.unshift([opened, depth]);
    }
    for (const delta of [-1, 1]) {
      const floor = state.floor + delta;
      if (floor < 0 || floor > 4) continue;
      const next = { ...state, floor };
      const id = key(next);
      if (depth + 1 < (distances.get(id) ?? Infinity)) {
        distances.set(id, depth + 1);
        queue.push([next, depth + 1]);
      }
    }
  }
  return 0;
}
const limit = shortestMoves() + 2;

export function elevatorDispatch(): SpatialGame {
  let floor = 0,
    onboard = 0,
    done = 0,
    moves = 0,
    lost = false;
  const open = () => {
    for (let p = 0; p < passengers.length; p++)
      if (onboard & (1 << p) && passengers[p].dest === floor) {
        onboard &= ~(1 << p);
        done |= 1 << p;
      }
    for (let p = 0; p < passengers.length && bitCount(onboard) < capacity; p++)
      if (!(done & (1 << p)) && !(onboard & (1 << p)) && passengers[p].start === floor) onboard |= 1 << p;
  };
  return {
    blocks: () =>
      [0, 1, 2, 3, 4].flatMap((f) => [
        box(f, 1, 0, '#387d91', `${f + 1}층`, 0.92, 0.92, 0.15),
        ...passengers.flatMap((p, i) =>
          p.start === f && !(done & (1 << i)) && !(onboard & (1 << i))
            ? [
                box(
                  f + (i % 3) * 0.2 - 0.2,
                  1,
                  0.25 + Math.floor(i / 3) * 0.35,
                  '#77cfa7',
                  `P${i + 1}→${p.dest + 1}`,
                  0.2,
                  0.2,
                  0.3,
                ),
              ]
            : [],
        ),
        ...(floor === f ? [box(f, 1, 0.2, '#f1bb61', `승객 ${bitCount(onboard)}/${capacity}`, 0.72, 0.72, 0.5)] : []),
      ]),
    actions: () => (lost || done === 31 ? [] : ['▲', '▼', '열기']),
    play: (action) => {
      if (action === '열기') {
        open();
        return;
      }
      const next = floor + (action === '▲' ? 1 : action === '▼' ? -1 : 0);
      if (next < 0 || next > 4 || next === floor) return;
      floor = next;
      moves++;
      if (moves > limit) lost = true;
    },
    won: () => done === 31 && onboard === 0,
    lost: () => lost,
    info: () => `층 ${floor + 1} · 탑승 ${bitCount(onboard)}/${capacity} · 이동 ${moves}/${limit}`,
  };
}
function bitCount(value: number) {
  let n = 0;
  for (; value; value &= value - 1) n++;
  return n;
}
