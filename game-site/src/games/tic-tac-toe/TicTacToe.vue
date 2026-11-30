<script setup lang="ts">
import { readStored, writeStored } from '../../composables/storage';
import { computed, onMounted, ref, watch } from 'vue';

import { createGame, playMove, resetGame } from './engine';
import { useGameLocale } from '../../composables/useGameLocale';

interface Results {
  X: number
  O: number
  draws: number
}

const STORAGE_KEY = 'game-site:tic-tac-toe:results';
const game = ref(createGame());
const results = ref<Results>({ X: 0, O: 0, draws: 0 });
const { locale } = useGameLocale();

const statusMessage = computed(() => {
  if (game.value.status === 'won') {
    return ({ en: `${game.value.winner} wins!`, ko: `${game.value.winner} 승리!`, ja: `${game.value.winner} の勝ち！`, zh: `${game.value.winner} 获胜！` })[locale.value];
  }
  if (game.value.status === 'draw') {
    return ({ en: 'It is a draw.', ko: '무승부입니다.', ja: "引き分けです。", zh: "这是平局。" })[locale.value];
  }
  return ({ en: `${game.value.currentPlayer}'s turn.`, ko: `${game.value.currentPlayer} 차례입니다.`, ja: `${game.value.currentPlayer} の番です。`, zh: `${game.value.currentPlayer} 落子。` })[locale.value];
});

function selectCell(index: number) {
  game.value = playMove(game.value, index);
}

function restart() {
  game.value = resetGame();
}

onMounted(() => {
  try {
    const stored = readStored(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<Results>;
      results.value = {
        X: Number.isFinite(parsed.X) ? Number(parsed.X) : 0,
        O: Number.isFinite(parsed.O) ? Number(parsed.O) : 0,
        draws: Number.isFinite(parsed.draws) ? Number(parsed.draws) : 0,
      };
    }
  }
  catch {
    writeStored(STORAGE_KEY, null);
  }
});

watch(() => game.value.status, (status, previousStatus) => {
  if (previousStatus !== 'playing' || status === 'playing') {
    return;
  }
  if (status === 'won' && game.value.winner) {
    results.value[game.value.winner] += 1;
  }
  else if (status === 'draw') {
    results.value.draws += 1;
  }
  writeStored(STORAGE_KEY, JSON.stringify(results.value));
});
</script>

<template>
  <section class="tic-tac-toe" aria-labelledby="tic-tac-toe-title">
    <header>
    <h1 id="tic-tac-toe-title">{{ ({ ko: '틱택토', en: 'Tic-Tac-Toe', ja: '三目並べ', zh: '井字棋' })[locale] }}</h1>
      <p>{{ ({ ko: '두 사람이 번갈아 칸을 선택해 가로, 세로 또는 대각선 세 칸을 먼저 완성하세요.', en: 'Take turns completing three cells in a row, column, or diagonal.', ja: '交互にマスを選び、縦・横・斜めに3つ並べましょう。', zh: '轮流选择格子，先在横、竖或对角线上连成三子即获胜。' })[locale] }}</p>
    </header>

    <p class="status" aria-live="polite">{{ statusMessage }}</p>

    <div class="board" role="grid" :aria-label="({ ko: '틱택토 게임판', en: 'Tic-tac-toe board', ja: '三目並べの盤面', zh: '井字棋棋盘' })[locale]">
      <button
        v-for="(cell, index) in game.board"
        :key="index"
        class="cell"
        :class="{ winner: game.winningLine?.includes(index) }"
        type="button"
        role="gridcell"
        :aria-label="`${index + 1} · ${cell || ({ ko: '빈 칸', en: 'empty', ja: '空きマス', zh: '空格' })[locale]}`"
        :disabled="cell !== null || game.status !== 'playing'"
        @click="selectCell(index)"
      >
        {{ cell }}
      </button>
    </div>

    <button class="restart" type="button" @click="restart">{{ ({ ko: '새 게임', en: 'New game', ja: '新しいゲーム', zh: '新游戏' })[locale] }}</button>

    <dl class="results" :aria-label="({ ko: '이 브라우저의 경기 기록', en: 'Game records in this browser', ja: 'このブラウザーの対戦記録', zh: '此浏览器中的比赛记录' })[locale]">
      <div><dt>{{ ({ ko: 'X 승', en: 'X wins', ja: 'X の勝利', zh: 'X 胜' })[locale] }}</dt><dd>{{ results.X }}</dd></div>
      <div><dt>{{ ({ ko: 'O 승', en: 'O wins', ja: 'O の勝利', zh: 'O 胜' })[locale] }}</dt><dd>{{ results.O }}</dd></div>
      <div><dt>{{ ({ ko: '무승부', en: 'Draws', ja: '引き分け', zh: '平局' })[locale] }}</dt><dd>{{ results.draws }}</dd></div>
    </dl>
  </section>
</template>

<style scoped>
.tic-tac-toe { display: grid; justify-items: center; gap: 1.25rem; width: min(100%, 34rem); margin-inline: auto; }
.tic-tac-toe header { text-align: center; }
.tic-tac-toe h1 { margin: 0 0 .5rem; }
.tic-tac-toe p { margin: 0; line-height: 1.6; }
.status { min-height: 1.5rem; font-size: 1.125rem; font-weight: 700; }
.board { display: grid; grid-template-columns: repeat(3, minmax(4.5rem, 7rem)); gap: .5rem; }
.cell { aspect-ratio: 1; border: 1px solid var(--border-color, #cbd5e1); border-radius: .75rem; background: var(--surface-background, #fff); color: inherit; font: 700 clamp(2rem, 10vw, 3.5rem)/1 sans-serif; cursor: pointer; }
.cell:hover:not(:disabled), .cell:focus-visible { border-color: var(--accent-color, #2563eb); outline: 3px solid color-mix(in srgb, var(--accent-color, #2563eb) 25%, transparent); }
.cell:disabled { cursor: default; opacity: 1; }
.cell.winner { border-color: #16a34a; background: #dcfce7; color: #166534; }
.restart { min-height: 2.75rem; padding: .65rem 1.25rem; border: 0; border-radius: .65rem; background: var(--accent-color, #2563eb); color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
.results { display: flex; gap: 1.5rem; margin: 0; text-align: center; }
.results div { display: grid; gap: .2rem; }
.results dt { color: var(--muted-color, #64748b); font-size: .875rem; }
.results dd { margin: 0; font-weight: 700; }
</style>
