<script setup lang="ts">
import { computed, ref } from 'vue';
import { useGameLocale } from '../../composables/useGameLocale';
import { createSudokuGame } from './engine';
const { locale, copy: localeCopy } = useGameLocale(); const game = ref(createSudokuGame()); const selected = ref<number | null>(null);
const copy = computed(() => ({ en: { title: 'Sudoku', intro: 'Fill every row, column, and box with digits 1–9.', reset: 'New puzzle', select: 'Selected cell', won: 'Puzzle complete!', hint: 'Choose a blank cell, then a digit.' },
  ko: { title: '스도쿠', intro: '각 행·열·3×3 칸에 1부터 9까지 채워 보세요.', reset: '새 퍼즐', select: '선택한 칸', won: '퍼즐을 완성했어요!', hint: '빈칸을 고른 뒤 숫자를 눌러 주세요.' },
  ja: { title: "数独", intro: "各行・列・3×3のブロックに1から9を入れましょう。", reset: "新しいパズル", select: "選択したマス", won: "パズルを終えました！", hint: "空白を選択したら、番号をクリックします。" },
  zh: { title: "数独", intro: "在每一行、每一列和每个 3×3 宫格填入 1 到 9。", reset: "新谜题", select: "选中的格子", won: "你已经完成了拼图！", hint: "选择空白后，单击该号码。" } })[locale.value]);
const labels = computed(() => ({
  ko: ['후보 메모','후보 자동 채우기','되돌리기','다시 적용','빈칸','입력 검사','힌트','잘못된 칸'],
  en: ['Pencil marks','Fill candidates','Undo','Redo','Empty cells','Check entries','Hint','Incorrect cells'],
  ja: ['メモ','候補を自動入力','元に戻す','やり直す','空きマス','入力を確認','ヒント','誤り'],
  zh: ['候选笔记','自动填候选数','撤销','重做','空格','检查输入','提示','错误格数'],
})[locale.value]);
const pencil = ref(false);
const notes = ref<Record<number, number[]>>({});
const checked = ref(false);
type Snapshot = { board: number[]; notes: Record<number, number[]> };
const past = ref<Snapshot[]>([]);
const future = ref<Snapshot[]>([]);
function peers(a: number, b: number) {
  const row = (n: number) => Math.floor(n / 9);
  const box = (n: number) => Math.floor(row(n) / 3) * 3 + Math.floor(n % 9 / 3);
  return a !== b && (row(a) === row(b) || a % 9 === b % 9 || box(a) === box(b));
}
function conflict(index: number, value: number) {
  return value !== 0 && game.value.board.some((other, i) => other === value && peers(index, i));
}
function wrong(index: number) {
  return Boolean(game.value.board[index] && game.value.board[index] !== game.value.solution[index]);
}
const incorrect = computed(() => game.value.board.filter((_, i) => wrong(i)).length);
function snapshot(): Snapshot { return { board: [...game.value.board], notes: { ...notes.value } }; }
function remember() { past.value.push(snapshot()); future.value = []; checked.value = false; }
function syncStatus() {
  game.value.status = game.value.board.every((n,i) => n === game.value.solution[i]) ? 'won' : 'playing';
}
function restore(redo: boolean) {
  const source = redo ? future : past;
  const item = source.value.pop();
  if (!item) return;
  (redo ? past : future).value.push(snapshot());
  game.value.board = item.board;
  notes.value = item.notes;
  checked.value = false;
  syncStatus();
}
function choose(index: number) { selected.value = index; }
function digit(value: number, hint = false) {
  const index = selected.value;
  if (index === null || game.value.givens[index] || game.value.status === 'won') return;
  remember();
  if (pencil.value && !hint && !game.value.board[index]) {
    const current = notes.value[index] || [];
    notes.value[index] = current.includes(value) ? current.filter(n => n !== value) : [...current, value].sort();
    return;
  }
  game.value.board[index] = !hint && game.value.board[index] === value ? 0 : value;
  notes.value[index] = [];
  syncStatus();
}
function fillNotes() {
  remember();
  game.value.board.forEach((n,i) => {
    if (!n) notes.value[i] = [1,2,3,4,5,6,7,8,9].filter(value => !conflict(i,value));
  });
}
function hint() {
  let i = selected.value;
  if (i === null || game.value.board[i] === game.value.solution[i]) i = game.value.board.findIndex((n,j) => n !== game.value.solution[j]);
  if (i < 0) return;
  choose(i);
  digit(game.value.solution[i], true);
}
function reset() {
  game.value = createSudokuGame(); selected.value = null; notes.value = {};
  past.value = []; future.value = []; checked.value = false; pencil.value = false;
}
</script>
<template><section class="sudoku" aria-labelledby="sudoku-title"><header><p class="eyebrow">IT-BOX · LOGIC</p><h1 id="sudoku-title">{{ copy.title }}</h1><p>{{ copy.intro }}</p></header><div class="board" role="grid" :aria-label="localeCopy.accessibility.sudokuBoard"><button v-for="(value, index) in game.board" :key="index" type="button" role="gridcell" :class="{ given: game.givens[index], selected: selected === index, peer: selected !== null && peers(selected,index), same: selected !== null && value && value === game.board[selected], conflict: conflict(index,value), wrong: checked && wrong(index) }" :aria-label="localeCopy.accessibility.sudokuCell(Math.floor(index / 9), index % 9)" @click="choose(index)"><span v-if="value">{{ value }}</span><small v-else>{{ notes[index]?.join(' ') }}</small></button></div><p class="status" aria-live="polite">{{ game.status === 'won' ? copy.won : selected === null ? copy.hint : `${copy.select}: ${Math.floor(selected / 9) + 1}, ${selected % 9 + 1}` }}</p><div class="digits" role="group" :aria-label="localeCopy.accessibility.sudokuDigits"><button v-for="value in 9" :key="value" type="button" @click="digit(value)">{{ value }}</button></div><div class="digits">
<button :aria-pressed="pencil" @click="pencil = !pencil">{{ labels[0] }}</button>
<button :disabled="game.status === 'won'" @click="fillNotes">{{ labels[1] }}</button>
<button :disabled="!past.length" @click="restore(false)">{{ labels[2] }}</button>
<button :disabled="!future.length" @click="restore(true)">{{ labels[3] }}</button>
<button @click="checked = true">{{ labels[5] }}</button>
<button :disabled="game.status === 'won'" @click="hint">{{ labels[6] }}</button>
</div><p>{{ labels[4] }} · {{ game.board.filter(n => !n).length }}</p>
<p v-if="checked" role="status">{{ labels[7] }} · {{ incorrect }}</p><button class="reset" type="button" @click="reset">{{ copy.reset }}</button></section></template>
<style scoped>.sudoku{display:grid;justify-items:center;gap:1rem;width:min(100%,38rem);margin:0 auto;color:var(--text-color);text-align:center}header h1{margin:0 0 .4rem;font-size:clamp(2rem,7vw,3rem)}header p:last-child{margin:0;color:var(--muted-color)}.eyebrow{margin:0 0 .25rem;color:#8b5cf6;font-size:.75rem;font-weight:800;letter-spacing:.15em}.board{display:grid;grid-template-columns:repeat(9,1fr);width:min(100%,27rem);gap:1px;border:3px solid #6d28d9;background:#6d28d9}.board button{aspect-ratio:1;border:0;color:var(--text-color);background:var(--surface-background);font-size:clamp(.9rem,4vw,1.4rem);cursor:pointer}.board button:nth-child(3n){border-right:2px solid #6d28d9}.board button:nth-child(n+28):nth-child(-n+36),.board button:nth-child(n+55):nth-child(-n+63){border-top:2px solid #6d28d9}.board button.given{color:#8b5cf6;font-weight:800}.board button.selected{background:#ddd6fe;color:#4c1d95}.status{min-height:1.5rem;margin:0;color:var(--muted-color)}.digits{display:flex;flex-wrap:wrap;justify-content:center;gap:.4rem}.digits button,.reset{border:0;border-radius:.5rem;padding:.65rem .9rem;color:#fff;background:#7c3aed;font-weight:700;cursor:pointer}.reset{background:#6d28d9}</style>

<style scoped>
.board button.peer { background:var(--control-background); }
.board button.same { box-shadow:inset 0 0 0 2px #8b5cf6; }
.board button.selected { outline:2px solid #7c3aed; outline-offset:-2px; }
.board button.conflict,.board button.wrong { color:#b91c1c; background:#fee2e2; }
.board small { display:block; font-size:clamp(.45rem,1.8vw,.65rem); line-height:1.15; }
.digits button[aria-pressed=true] { outline:2px solid currentColor; }
</style>
