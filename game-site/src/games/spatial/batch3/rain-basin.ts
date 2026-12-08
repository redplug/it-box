import { box, type SpatialGame } from '../engine-shared';

export function rainBasin(): SpatialGame {
  const initial = [1, 2, 1, 3, 4, 0, 4];
  const heights = [...initial];
  const goal = 10;
  const raised: number[] = [];
  let undo = true;
  const water = () =>
    heights.reduce((sum, height, i) => {
      const left = Math.max(...heights.slice(0, i + 1));
      const right = Math.max(...heights.slice(i));
      return sum + Math.max(0, Math.min(left, right) - height);
    }, 0);
  const actions = () => [...heights.map((_, i) => `기둥${i + 1}`), ...(undo && raised.length ? ['되돌리기'] : [])];

  return {
    blocks: () =>
      heights.flatMap((height, i) => {
        const trapped = Math.max(
          0,
          Math.min(Math.max(...heights.slice(0, i + 1)), Math.max(...heights.slice(i))) - height,
        );
        return [
          box(i, 1, 0, '#6881a3'),
          ...Array.from({ length: height }, (_, z) => box(i, 1, 0.2 + z * 0.28, '#e47b85', '', 0.72, 0.72, 0.26)),
          ...Array.from({ length: trapped }, (_, z) =>
            box(i, 1, 0.2 + (height + z) * 0.28, '#47b7d2', '', 0.7, 0.7, 0.24),
          ),
        ];
      }),
    actions,
    play: (key) => {
      if (key === '되돌리기' && undo && raised.length) {
        heights[raised.pop()!]--;
        undo = false;
        return;
      }
      const i = Number(key.slice(2)) - 1;
      if (i >= 0 && i < heights.length && raised.length < 3) {
        heights[i]++;
        raised.push(i);
      }
    },
    won: () => water() === goal,
    lost: () => raised.length >= 3 && water() !== goal,
    info: () => `물 ${water()}/${goal} · 블록 ${3 - raised.length} · 되돌리기 ${undo && raised.length ? 1 : 0}`,
  };
}
