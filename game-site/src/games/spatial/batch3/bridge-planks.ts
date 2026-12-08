import { box, type SpatialGame } from '../engine-shared';

const lengths = [8, 2, 3, 3, 3, 3, 2];
const widths = [7, 9, 8];

export function bridgePlanks(): SpatialGame {
  const remaining = lengths.map((_, id) => id),
    placed: number[][] = [[], [], []];
  let selected = -1;
  return {
    blocks: () => [
      ...widths.flatMap((width, gap) => [
        box(
          gap * 3,
          1,
          0,
          '#387d91',
          `강${gap + 1} ${placed[gap].reduce((a, i) => a + lengths[i], 0)}/${width}`,
          1.7,
          0.9,
          0.18,
        ),
        ...placed[gap].map((i, n) =>
          box(gap * 3 + 0.15 + n * 0.42, 1, 0.22, '#d4a45e', `${lengths[i]}`, 0.4, 0.65, 0.22),
        ),
      ]),
      ...remaining.map((id, i) =>
        box(
          i % 4,
          3 + Math.floor(i / 4) * 0.8,
          0.2,
          i === selected ? '#f1bb61' : '#a77845',
          `P${id + 1}:${lengths[id]}`,
          0.8,
          0.3,
          0.16,
        ),
      ),
    ],
    actions: () => [
      ...remaining.map((id) => `P${id + 1}`),
      '구간1',
      '구간2',
      '구간3',
      ...(placed.some((gap) => gap.length) ? ['회수'] : []),
    ],
    play: (key) => {
      if (key === '회수') {
        for (let gap = 2; gap >= 0; gap--)
          if (placed[gap].length) {
            remaining.push(placed[gap].pop()!);
            selected = -1;
            return;
          }
      }
      const plank = /^P(\d+)$/.exec(key);
      if (plank) {
        selected = remaining.indexOf(Number(plank[1]) - 1);
        return;
      }
      const gap = /^구간([1-3])$/.exec(key);
      if (!gap || selected < 0 || selected >= remaining.length) return;
      const target = Number(gap[1]) - 1,
        index = selected,
        length = lengths[remaining[index]];
      if (placed[target].reduce((sum, i) => sum + lengths[i], 0) + length > widths[target]) return;
      const plankId = remaining.splice(index, 1)[0];
      placed[target].push(plankId);
      selected = -1;
    },
    won: () =>
      placed.every((gap, i) => gap.reduce((sum, id) => sum + lengths[id], 0) === widths[i]) && remaining.length === 0,
    lost: () => false,
    info: () => `강 폭 ${widths.join(', ')} · 남은 판자 ${remaining.map((id) => `P${id + 1}`).join(', ') || '없음'}`,
  };
}
