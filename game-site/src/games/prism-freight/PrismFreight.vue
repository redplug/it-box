<script setup lang="ts">
import { finishRound } from '../../composables/useGameRecords';
import { computed, ref } from 'vue';
import { useBestScore } from '../../composables/useBestScore';
import { useGameLocale } from '../../composables/useGameLocale';
import { isDelivered, minimumTransfers, stages, transfer } from './engine';

const strings = {
  ko: { stage: '스테이지', moves: '이동', par: '최소', best: '내 기록', undo: '되돌리기', reset: '재시작', next: '다음 스테이지', done: '배송 완료!', perfect: '최소 이동으로 배송했어요!', all: '마지막 스테이지 완료!', hint: '빛이 있는 정거장을 고른 뒤 이웃 정거장을 누르세요.', chosen: '이웃 정거장을 고르세요.', invalid: '빛은 바로 이웃한 정거장으로만 옮길 수 있어요.', empty: '빛이 있는 정거장을 고르세요.', current: '현재', target: '목표', station: '정거장' },
  en: { stage: 'Stage', moves: 'Moves', par: 'Minimum', best: 'Best', undo: 'Undo', reset: 'Restart', next: 'Next stage', done: 'Delivery complete!', perfect: 'Delivered in the fewest moves!', all: 'Final stage complete!', hint: 'Choose a station with light, then choose its neighbor.', chosen: 'Choose a neighboring station.', invalid: 'Light can only move to a neighboring station.', empty: 'Choose a station with light.', current: 'Current', target: 'Target', station: 'Station' },
  ja: { stage: 'ステージ', moves: '移動', par: '最少', best: '自己ベスト', undo: '元に戻す', reset: 'やり直す', next: '次のステージ', done: '配送完了！', perfect: '最少手数で配送完了！', all: '最終ステージクリア！', hint: '光のある駅を選び、隣の駅を押します。', chosen: '隣の駅を選んでください。', invalid: '光は隣の駅にだけ移せます。', empty: '光のある駅を選んでください。', current: '現在', target: '目標', station: '駅' },
  zh: { stage: '关卡', moves: '步数', par: '最少步数', best: '最佳纪录', undo: '撤销', reset: '重新开始', next: '下一关', done: '配送完成！', perfect: '已用最少步数完成配送！', all: '最后一关已完成！', hint: '选择有光的站点，然后选择相邻站点。', chosen: '请选择相邻站点。', invalid: '光只能移动到相邻站点。', empty: '请选择有光的站点。', current: '当前', target: '目标', station: '站点' },
};

const { locale, gameTitle, gameDescription } = useGameLocale();
const copy = computed(() => strings[locale.value]);
const records = stages.map(() => useBestScore((moves, best) => moves < best));
const stageIndex = ref(0);
let completedMoves: number[] = [];
const stage = computed(() => stages[stageIndex.value]);
const board = ref<readonly number[]>(stage.value.start);
const history = ref<ReadonlyArray<readonly number[]>>([]);
const selected = ref<number | null>(null);
const feedback = ref<'invalid' | 'empty' | null>(null);
const won = computed(() => isDelivered(board.value, stage.value.goal));
const par = computed(() => minimumTransfers(stage.value.start, stage.value.goal));
const best = computed(() => records[stageIndex.value].best.value);
const message = computed(() => {
  if (won.value) {
    if (history.value.length === par.value) return copy.value.perfect;
    return copy.value.done;
  }
  if (feedback.value) return copy.value[feedback.value];
  return selected.value === null ? copy.value.hint : copy.value.chosen;
});

function reset(index = stageIndex.value) {
  stageIndex.value = index;
  board.value = stage.value.start;
  history.value = [];
  selected.value = null;
  feedback.value = null;
}

function selectStage(index: number) {
  completedMoves = [];
  reset(index);
}

function nextStage() {
  if (completedMoves.length === stageIndex.value) completedMoves.push(history.value.length);
  reset(stageIndex.value + 1);
}

function choose(index: number) {
  if (won.value) return;
  feedback.value = null;
  const from = selected.value;
  if (from === index) {
    selected.value = null;
    return;
  }
  if (from === null) {
    if (board.value[index] > 0) selected.value = index;
    else feedback.value = 'empty';
    return;
  }
  const next = transfer(board.value, from, index);
  if (next === board.value) {
    feedback.value = 'invalid';
    return;
  }
  history.value = [...history.value, board.value];
  board.value = next;
  selected.value = null;
  if (!won.value) return;
  records[stageIndex.value].updateBest(history.value.length);
  if (stageIndex.value === stages.length - 1 && completedMoves.length === stageIndex.value) {
    finishRound('prism-freight', completedMoves.reduce((sum, moves) => sum + moves, history.value.length));
    completedMoves = [];
  }
}

function undo() {
  const previous = history.value[history.value.length - 1];
  if (won.value || !previous) return;
  board.value = previous;
  history.value = history.value.slice(0, -1);
  selected.value = null;
  feedback.value = null;
}

function focusNeighbor(event: KeyboardEvent, index: number) {
  const adjacent = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
  if (!adjacent) return;
  event.preventDefault();
  const station = event.currentTarget as HTMLButtonElement;
  const next = adjacent < 0 ? station.previousElementSibling : station.nextElementSibling;
  if (index + adjacent >= 0 && index + adjacent < board.value.length && next instanceof HTMLButtonElement) next.focus();
}
</script>

<template>
  <section class="freight" aria-labelledby="freight-title">
    <header>
      <h1 id="freight-title">{{ gameTitle('prism-freight') }}</h1>
      <p>{{ gameDescription('prism-freight') }}</p>
    </header>

    <div class="game-panel">
      <div class="toolbar">
        <label>
          {{ copy.stage }}
          <select :value="stageIndex" @change="selectStage(Number(($event.target as HTMLSelectElement).value))">
            <option v-for="(_, index) in stages" :key="index" :value="index">{{ index + 1 }} / {{ stages.length }}</option>
          </select>
        </label>
        <dl class="stats">
          <div><dt>{{ copy.moves }}</dt><dd data-testid="moves">{{ history.length }}</dd></div>
          <div><dt>{{ copy.par }}</dt><dd>{{ par }}</dd></div>
          <div><dt>{{ copy.best }}</dt><dd data-testid="best">{{ best ?? '—' }}</dd></div>
        </dl>
      </div>

      <p class="station-legend">{{ copy.current }} / {{ copy.target }}</p>
      <div class="stations" role="group" :aria-label="gameTitle('prism-freight')">
        <button
          v-for="(amount, index) in board" :key="index" type="button" class="station"
          :class="{ matched: amount === stage.goal[index], destination: selected !== null && Math.abs(selected - index) === 1 }"
          :aria-label="`${copy.station} ${index + 1} · ${copy.current} ${amount} · ${copy.target} ${stage.goal[index]}`"
          :aria-pressed="selected === index"
          :aria-disabled="won"
          data-testid="station"
          @click="choose(index)" @keydown="focusNeighbor($event, index)"
        >
          <span class="station-index">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="cargo" aria-hidden="true">
            <span v-for="light in Math.max(amount, stage.goal[index])" :key="light" class="light" :class="{ lit: light <= amount }" />
          </span>
          <span class="amount">{{ amount }} <span class="separator">/</span> {{ stage.goal[index] }}</span>
          <span class="check" aria-hidden="true">{{ amount === stage.goal[index] ? '✓' : '' }}</span>
        </button>
      </div>

      <p class="status" aria-live="polite" data-testid="status">
        {{ message }}<template v-if="won && stageIndex === stages.length - 1"> {{ copy.all }}</template>
      </p>
      <div class="actions">
        <button type="button" :disabled="!history.length || won" @click="undo">{{ copy.undo }}</button>
        <button type="button" @click="reset()">{{ copy.reset }}</button>
        <button v-if="won && stageIndex < stages.length - 1" type="button" class="primary" @click="nextStage">{{ copy.next }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.freight { width: min(100%, 38rem); margin: 0 auto; color: var(--text-color); }
header { margin-bottom: 1.25rem; }
h1 { font-size: clamp(2rem, 6vw, 3.2rem); line-height: 1.12; margin: 0 0 .45rem; }
header p { margin: 0; color: var(--muted-color); }
.game-panel { border: 1px solid #35485e; border-radius: 1.15rem; padding: clamp(.75rem, 4vw, 1.5rem); background: #101f2f; color: #f0f6ff; }
.toolbar { display: flex; flex-wrap: wrap; gap: .75rem 1rem; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.toolbar label { display: grid; gap: .25rem; color: #c6d5ea; font-size: .82rem; }
select, .actions button { min-height: 44px; border: 1px solid #607792; border-radius: .6rem; background: #21364c; color: #fff; font: inherit; padding: .45rem .65rem; }
.stats { display: flex; gap: .8rem; margin: 0; }
.stats div { display: grid; gap: .25rem; min-width: 2.5rem; text-align: center; }
.stats dt { color: #c6d5ea; font-size: .8rem; }
.stats dd { margin: 0; font-size: 1.35rem; font-weight: 750; font-variant-numeric: tabular-nums; }
.station-legend { text-align: right; color: #c6d5ea; font-size: .8rem; margin: 0 .9rem .4rem 0; }
.stations { display: grid; gap: .4rem; }
.station { display: grid; grid-template-columns: 2rem 1fr auto 1rem; align-items: center; gap: .45rem; min-height: 51px; width: 100%; border-radius: .6rem; border: 1px solid #40566f; color: #fff; background: #1a2c3e; cursor: pointer; padding: .45rem .65rem; }
.station:hover, .station.destination { border-color: #84d4fe; }
.station[aria-pressed="true"] { background: #264259; border-color: #bceaff; }
.station[aria-disabled="true"] { cursor: default; }
.station-index { color: #a9c1dc; font-variant-numeric: tabular-nums; }
.cargo { display: flex; flex-wrap: wrap; gap: .28rem; }
.light { width: .65rem; height: .65rem; border: 1px solid #6682a0; border-radius: .17rem; transform: rotate(45deg); }
.light.lit { background: #77ddfc; border-color: #b3f3ff; }
.matched .light.lit { background: #80e8bb; border-color: #b5f7d8; }
.amount { font-variant-numeric: tabular-nums; font-size: 1.05rem; font-weight: 700; white-space: nowrap; }
.separator { color: #a9c1dc; }
.check { color: #80e8bb; font-weight: 800; }
.status { min-height: 1.5em; margin: 1rem 0 .65rem; color: #d1e0f0; }
.actions { display: flex; flex-wrap: wrap; gap: .55rem; }
.actions button { cursor: pointer; }
.actions button:disabled { cursor: default; opacity: .6; }
.actions .primary { background: #a3e8ff; color: #10243a; border-color: #a3e8ff; font-weight: 700; }
.station:focus-visible, .actions button:focus-visible, select:focus-visible { outline: 3px solid #bceaff; outline-offset: 2px; }
</style>
