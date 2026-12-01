<script setup lang="ts">
import { finishRound, isRecordControl } from '../../composables/useGameRecords';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useBestScore } from '../../composables/useBestScore';
import { useGameLocale } from '../../composables/useGameLocale';
import { createSokobanGame, movePlayer, type Direction } from './engine';

const { locale, copy: localeCopy } = useGameLocale();
const game = ref(createSokobanGame());
const { best, updateBest } = useBestScore((score, current) => score < current);
const copy = computed(() => ({ en: { title: 'Sokoban', intro: 'Push every box onto a target.', moves: 'Moves', best: 'Best', reset: 'Reset level', won: 'Level complete!', controls: 'Arrow keys or buttons' },
  ko: { title: '창고 밀기', intro: '모든 상자를 목표 지점으로 밀어 넣으세요.', moves: '이동', best: '최고 기록', reset: '레벨 다시 시작', won: '레벨을 완료했어요!', controls: '방향키 또는 버튼으로 이동하세요.' },
  ja: { title: "倉庫パズル", intro: "すべてのボックスをターゲット ポイントにスライドさせます。", moves: "移動", best: "最高の記録", reset: "レベルを再起動します", won: "ステージクリア！", controls: "矢印キーまたはボタンで移動します。" },
  zh: { title: "推箱子", intro: "将所有框滑入目标点。", moves: "运动", best: "最佳记录", reset: "重新启动级别", won: "关卡完成！", controls: "使用方向键或按钮移动。" } })[locale.value]);
const history = ref<ReturnType<typeof createSokobanGame>[]>([]);
const directions = ['up', 'right', 'down', 'left'] as const;
const arrows = ['↑','→','↓','←'];
const moves = ref<Direction[]>([]);
const assisted = ref(false);
const labels = computed(() => ({
  ko: ['되돌리기','이동 기록 재생','밀 수 있는 방향','상자가 모서리에 갇혔습니다.'],
  en: ['Undo','Replay moves','Available pushes','A box is stuck in a corner.'],
  ja: ['元に戻す','手順を再生','押せる方向','箱が角で動けません。'],
  zh: ['撤销','回放移动','可推方向','箱子卡在角落。']
})[locale.value]);
const pushes = computed(() => directions.flatMap((dir, index) => {
  const next = movePlayer(game.value, dir);
  return next.boxes.some((box,i) => box !== game.value.boxes[i]) ? [arrows[index]] : [];
}));
const stuck = computed(() => {
  const {boxes, targets, columns, tiles} = game.value;
  return boxes.some(i => !targets.includes(i) && (tiles[i-1] === '#' || tiles[i+1] === '#') && (tiles[i-columns] === '#' || tiles[i+columns] === '#'));
});
let timer: ReturnType<typeof setInterval> | undefined;
const replaying = ref(false);
function stopReplay() { clearInterval(timer); replaying.value = false; }
function replay() {
  if (!moves.value.length || replaying.value) return;
  replaying.value = true;
  let index = 0;
  game.value = createSokobanGame();
  timer = setInterval(() => {
    game.value = movePlayer(game.value, moves.value[index++]);
    if (index === moves.value.length) stopReplay();
  }, 200);
}
function undo() {
  const previous = history.value.pop();
  if (previous) { game.value = previous; moves.value.pop(); assisted.value = true; }
}
let start: Touch | undefined;
function swipe(event: TouchEvent) {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  start = undefined;
  if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24)
    play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
}
function play(direction: Direction) {
  if (replaying.value || game.value.status !== 'playing') return;
  const next = movePlayer(game.value, direction);
  if (next === game.value) return;
  history.value.push(game.value); moves.value.push(direction); game.value = next;
  if (game.value.status === 'won' && !assisted.value) {
    updateBest(game.value.moves);
    finishRound('sokoban', game.value.moves);
  }
}
function reset() { stopReplay(); history.value = []; moves.value = []; assisted.value = false; game.value = createSokobanGame(); }
function handleKey(event: KeyboardEvent) { if (isRecordControl(event)) return; const directions: Record<string, Direction> = { ArrowUp: 'up', ArrowRight: 'right', ArrowDown: 'down', ArrowLeft: 'left', w: 'up', d: 'right', s: 'down', a: 'left' }; const direction = directions[event.key]; if (direction) { event.preventDefault(); play(direction); } }
function cellClass(index: number) { return { wall: game.value.tiles[index].includes('#'), target: game.value.targets.includes(index), box: game.value.boxes.includes(index), player: game.value.player === index }; }
onBeforeUnmount(stopReplay);
onMounted(() => window.addEventListener('keydown', handleKey));
onBeforeUnmount(() => window.removeEventListener('keydown', handleKey));
</script>

<template>
  <section class="sokoban" aria-labelledby="sokoban-title">
    <header><p class="eyebrow">IT-BOX · PUZZLE</p><h1 id="sokoban-title">{{ copy.title }}</h1><p>{{ copy.intro }}</p></header>
    <div class="stats"><span>{{ copy.moves }} <strong>{{ game.moves }}</strong></span><span>{{ copy.best }} <strong>{{ best ?? '—' }}</strong></span></div>
    <div class="board" style="touch-action:none" @touchstart="start = $event.touches[0]" @touchend="swipe" role="grid" :style="{ '--columns': game.columns }" :aria-label="copy.controls"><button v-for="(_, index) in game.tiles.flatMap(row => row.split(''))" :key="index" type="button" role="gridcell" :class="cellClass(index)" :aria-label="`${index + 1}`" disabled>{{ cellClass(index).player ? '●' : cellClass(index).box ? '■' : cellClass(index).target ? '◎' : '' }}</button></div>
    <p class="status" aria-live="polite">{{ game.status === 'won' ? copy.won : copy.controls }}</p>
    <div class="controls"><button type="button" :aria-label="localeCopy.accessibility.up" @click="play('up')">↑</button><button type="button" :aria-label="localeCopy.accessibility.left" @click="play('left')">←</button><button type="button" :aria-label="localeCopy.accessibility.down" @click="play('down')">↓</button><button type="button" :aria-label="localeCopy.accessibility.right" @click="play('right')">→</button></div>
    <p>{{ labels[2] }} · {{ pushes.join(' ') || '—' }}</p>
    <p v-if="stuck" role="status">{{ labels[3] }}</p>
    <div><button :disabled="replaying || !moves.length" @click="undo">{{ labels[0] }}</button> <button :disabled="replaying || !moves.length" @click="replay">{{ labels[1] }}</button></div>
    <button class="reset" type="button" @click="reset">{{ copy.reset }}</button>
  </section>
</template>

<style scoped>
.sokoban { display: grid; justify-items: center; gap: 1rem; width: min(100%, 38rem); margin: 0 auto; color: var(--text-color); text-align: center; } header h1 { margin: 0 0 .4rem; font-size: clamp(2rem, 7vw, 3rem); } header p:last-child { margin: 0; color: var(--muted-color); } .eyebrow { margin: 0 0 .25rem; color: #22c55e; font-size: .75rem; font-weight: 800; letter-spacing: .15em; } .stats { display: flex; justify-content: space-between; width: 100%; color: var(--muted-color); } .stats strong { color: var(--text-color); }
.board { display: grid; grid-template-columns: repeat(var(--columns), 1fr); width: min(100%, 28rem); gap: 3px; padding: .5rem; border-radius: .8rem; background: #334155; } .board button { aspect-ratio: 1; border: 0; border-radius: .25rem; color: #166534; background: #dcfce7; font-size: clamp(1rem, 6vw, 2rem); } .board button.wall { color: #cbd5e1; background: #475569; } .board button.target { background: #fef08a; } .board button.box { color: #92400e; background: #f59e0b; } .board button.player { color: #fff; background: #16a34a; } .board button.box.target { background: #22c55e; } .status { min-height: 1.5rem; margin: 0; color: var(--muted-color); } .controls { display: grid; grid-template-columns: repeat(3, 3rem); gap: .35rem; } .controls button { height: 3rem; border: 1px solid var(--border-color); border-radius: .5rem; color: var(--text-color); background: var(--control-background); font-size: 1.4rem; cursor: pointer; } .controls button:first-child { grid-column: 2; } .controls button:nth-child(2) { grid-column: 1; grid-row: 2; } .controls button:nth-child(3) { grid-column: 2; grid-row: 2; } .controls button:nth-child(4) { grid-column: 3; grid-row: 2; } .reset { border: 0; border-radius: .6rem; padding: .7rem 1.15rem; color: #fff; background: #16a34a; font-weight: 700; cursor: pointer; }
</style>
