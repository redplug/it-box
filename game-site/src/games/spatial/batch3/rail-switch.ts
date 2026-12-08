import { box, type SpatialGame } from '../engine-shared';

export function railSwitch(): SpatialGame {
  const routes = [0, 0, 0];
  const order = [2, 0, 3];
  const stops = ['A', 'B', 'C', 'D'];
  let sent = 0;
  let failed = false;
  const colors = ['#e47b85', '#f1bb61', '#77cfa7', '#6881a3'];

  return {
    blocks: () => [
      ...[[0, 1], [1, 1], [2, 0], [2, 1], [2, 2], [2, 3], [3, 0], [3, 1], [3, 2], [3, 3], [4, 0], [4, 1], [4, 2], [4, 3]].map(([x, y]) => box(x, y, 0, '#387d91', '')),
      box(0, 1, 0.35, '#387d91', '차고', 0.8, 0.8, 0.35),
      ...routes.map((route, i) => box(i === 0 ? 1 : 2, i === 0 ? 1 : i === 1 ? 0 : 2, 0.35, '#f1bb61', `S${i + 1} ${route ? '↓' : '↑'}`, 0.72, 0.72, 0.3)),
      ...order.slice(sent).map((destination, i) => box(-1, i * 0.8, 0.25, colors[destination], `열차${sent + i + 1}`, 0.7, 0.55, 0.25)),
      ...order
        .slice(0, sent)
        .map((destination, i) =>
          box(4, destination, 0.3 + i * 0.08, colors[destination], `열차${i + 1}`, 0.7, 0.55, 0.25),
        ),
    ],
    actions: () => ['S1', 'S2', 'S3', '출발'],
    play: (key) => {
      if (failed || sent === order.length) return;
      if (key === '출발') {
        const destination = routes[0] ? (routes[2] ? 3 : 2) : routes[1] ? 1 : 0;
        failed = destination !== order[sent];
        sent++;
      } else {
        const i = Number(key.slice(1)) - 1;
        if (i >= 0 && i < routes.length) routes[i] ^= 1;
      }
    },
    won: () => sent === order.length && !failed,
    lost: () => failed,
    info: () => `열차 ${sent}/${order.length} · S1 다음 S2·S3 분기 조정`,
  };
}
