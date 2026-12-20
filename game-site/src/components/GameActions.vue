<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { games, isInternalGame, type GameDefinition } from '../games/registry';
import { useGameLocale } from '../composables/useGameLocale';
import { useGameFavorites } from '../composables/useGameFavorites';

const props = defineProps<{ game: GameDefinition }>();
const { locale, copy } = useGameLocale();
const favorites = useGameFavorites();
const focus = ref(false);
const full = ref(false);
const message = ref<'done' | 'error'>();
const labels = computed(() => ({
  ko: { focus: '집중 모드', full: '전체 화면', link: '게임 주소 복사', next: '같은 분류 다음 게임', done: '복사됨', error: '요청을 처리할 수 없습니다.' },
  en: { focus: 'Focus mode', full: 'Full screen', link: 'Copy game link', next: 'Next in category', done: 'Copied', error: 'Action unavailable.' },
  ja: { focus: '集中モード', full: '全画面', link: 'ゲームのリンクをコピー', next: '同じ分類の次のゲーム', done: 'コピーしました', error: '操作できません。' },
  zh: { focus: '专注模式', full: '全屏', link: '复制游戏链接', next: '同类下一款游戏', done: '已复制', error: '操作失败。' },
})[locale.value]);
const next = computed(() => {
  const peers = games.filter(game => isInternalGame(game) && game.dimension === props.game.dimension);
  return peers.length > 1 ? peers[(peers.findIndex(game => game.slug === props.game.slug) + 1) % peers.length] : undefined;
});
function toggleFocus() {
  focus.value = !focus.value;
  document.documentElement.classList.toggle('game-focus', focus.value);
}
function syncFullscreen() { full.value = Boolean(document.fullscreenElement); }
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { message.value = 'error'; }
}
async function share() {
  try {
    await navigator.clipboard.writeText(new URL('/games/' + props.game.slug, location.origin).href);
    message.value = 'done';
  } catch { message.value = 'error'; }
}
onMounted(() => { syncFullscreen(); document.addEventListener('fullscreenchange', syncFullscreen); });
onBeforeUnmount(() => { document.documentElement.classList.remove('game-focus'); document.removeEventListener('fullscreenchange', syncFullscreen); });
</script>
<template>
  <div class="game-actions">
    <button type="button" :aria-pressed="focus" @click="toggleFocus">{{ labels.focus }}</button>
    <button type="button" :aria-pressed="full" @click="toggleFullscreen">{{ labels.full }}</button>
    <button type="button" @click="share">{{ labels.link }}</button>
    <button type="button" :aria-pressed="favorites.isFavorite(game.slug)" @click="favorites.toggleFavorite(game.slug)">{{ copy.favorites }}</button>
    <RouterLink v-if="next" :to="'/games/' + next.slug">{{ labels.next }}</RouterLink>
    <span v-if="message" role="status">{{ labels[message] }}</span>
  </div>
</template>
<style>
.game-actions { display:flex; flex-wrap:wrap; align-items:center; gap:.45rem; margin:.5rem 0 1rem; }
.game-actions button,.game-actions a { font:inherit; font-size:.85rem; padding:.45rem .65rem; border:1px solid var(--muted-color); border-radius:.4rem; background:var(--surface-background); color:var(--text-color); cursor:pointer; }
.game-actions button[aria-pressed=true] { outline:2px solid currentColor; }
.game-focus .app-shell :is(.sidebar,.itbox-toolbar,.game-player,.mobile-header,.legacy-topbar) { display:none; }
.game-focus .app-shell main { margin-left:0; }
</style>
