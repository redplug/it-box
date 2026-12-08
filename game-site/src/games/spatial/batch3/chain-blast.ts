import { box, type SpatialGame } from '../engine-shared';

export function chainBlast(): SpatialGame {
  const crates = new Set([0, 1, 3, 4, 6, 7, 8, 11]);
  const bombs = [
    { p: 2, kind: '가로' },
    { p: 12, kind: '주변' },
    { p: 10, kind: '세로' },
    { p: 17, kind: '주변' },
    { p: 22, kind: '가로' },
  ];
  const fired = new Set<number>();
  let shots = 0;
  const explode = (id: number) => {
    const queue = [id];
    while (queue.length) {
      const bombId = queue.shift()!;
      const { p, kind } = bombs[bombId];
      const x = p % 5;
      const y = Math.floor(p / 5);
      for (let target = 0; target < 25; target++) {
        const tx = target % 5;
        const ty = Math.floor(target / 5);
        const hit =
          (kind === '가로' && ty === y) ||
          (kind === '세로' && tx === x) ||
          (kind === '주변' && Math.abs(tx - x) <= 1 && Math.abs(ty - y) <= 1);
        if (!hit) continue;
        crates.delete(target);
        const chained = bombs.findIndex((bomb, i) => bomb.p === target && !fired.has(i));
        if (chained >= 0) {
          fired.add(chained);
          queue.push(chained);
        }
      }
    }
  };

  return {
    blocks: () => [
      ...Array.from({ length: 25 }, (_, p) =>
        box(
          p % 5,
          Math.floor(p / 5),
          0,
          crates.has(p) ? '#a87955' : '#387d91',
          crates.has(p) ? '▣' : '·',
          0.9,
          0.9,
          0.24,
        ),
      ),
      ...bombs.flatMap((bomb, i) =>
        fired.has(i) ? [] : [box(bomb.p % 5, Math.floor(bomb.p / 5), 0.4, '#e47b85', `불꽃 ${bomb.kind}`, 0.65, 0.65, 0.4)],
      ),
    ],
    actions: () => bombs.map((_, i) => `B${i + 1}`).filter((_, i) => !fired.has(i)),
    play: (key) => {
      const i = Number(key.slice(1)) - 1;
      if (i < 0 || i >= bombs.length || fired.has(i) || shots >= 2 || crates.size === 0) return;
      shots++;
      fired.add(i);
      explode(i);
    },
    won: () => crates.size === 0 && shots === 2,
    lost: () => shots >= 2 && crates.size > 0,
    info: () => `점화 ${shots}/2 · 상자 ${crates.size}`,
  };
}
