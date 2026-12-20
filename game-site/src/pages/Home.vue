<script setup lang="ts">
import { recentGames } from '../composables/recentGames';
import { getScoreRule } from '../games/score-rules.mjs';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { computed, ref } from 'vue';
import { gameGroups, games, isExternalGame, isInternalGame } from '../games/registry';
import GameIcon from '../components/GameIcon.vue';
import { useGameFavorites } from '../composables/useGameFavorites';
import { useGameLocale } from '../composables/useGameLocale';

const favorites = useGameFavorites();
const favoriteGames = computed(() => games.filter(game => favorites.favoriteSlugs.value.includes(game.slug)));
const { locale, copy, gameTitle, gameDescription } = useGameLocale();
const route = useRoute();
const router = useRouter();
const labels = computed(() => ({
  ko: ['제목 검색','설명 검색','장르','전체','아케이드','퍼즐','대전','기술','차원','점수판 지원','이름순','무작위 게임','최근 플레이','마지막 게임 열기','검색 결과 없음'],
  en: ['Search titles','Search descriptions','Genre','All','Arcade','Puzzle','Versus','Skill','Dimension','Ranked games','Sort by name','Random game','Recently played','Open last game','No matches'],
  ja: ['タイトル検索','説明検索','ジャンル','すべて','アーケード','パズル','対戦','スキル','次元','ランキング対応','名前順','ランダムゲーム','最近のゲーム','前回のゲームを開く','該当なし'],
  zh: ['搜索标题','搜索说明','类型','全部','街机','益智','对战','技巧','维度','支持排行榜','按名称排序','随机游戏','最近玩过','打开上次游戏','没有匹配结果'],
})[locale.value]);
const extra = computed(() => ({
  ko: ['즐겨찾기만','최근 게임 숨기기','검색 조건 초기화','검색 결과','간단히 보기'],
  en: ['Favorites only','Hide recently played','Reset filters','Matching games','Compact view'],
  ja: ['お気に入りのみ','最近遊んだゲームを除く','条件をリセット','検索結果','コンパクト表示'],
  zh: ['仅看收藏','隐藏最近玩过的游戏','重置筛选','匹配游戏','紧凑视图'],
})[locale.value]);
const compact = ref(false);
const genres = ['arcade', 'puzzle', 'versus', 'skill'];
function genre(slug: string) {
  if (['orbit-runner','lunar-descent','stack-dock','snake','breakout','flappy'].includes(slug)) return 'arcade';
  if (['tic-tac-toe','connect-four','chess'].includes(slug)) return 'versus';
  if (['reaction','typing','curling-stone','tightrope','wind-archery','ski-jump','slice-master'].includes(slug)) return 'skill';
  return 'puzzle';
}
function option(key: string) {
  return computed({
    get: () => typeof route.query[key] === 'string' ? String(route.query[key]) : '',
    set: (value: string) => { void router.replace({ query: { ...route.query, [key]: value || undefined } }); },
  });
}
const title = option('title'), description = option('description'), dimension = option('dimension');
const genreFilter = option('genre'), ranked = option('ranked'), sort = option('sort');
const starred = option('starred'), fresh = option('fresh');
const filterKeys = ['title','description','dimension','genre','ranked','sort','starred','fresh'];
function resetFilters() {
  const query = { ...route.query };
  for (const key of filterKeys) delete query[key];
  void router.replace({ query });
}
const groups = computed(() => gameGroups.filter(group => !dimension.value || dimension.value === group.dimension).map(group => {
  const matches = group.games.filter(game =>
    gameTitle(game.slug).toLocaleLowerCase(locale.value).includes(title.value.trim().toLocaleLowerCase(locale.value)) &&
    gameDescription(game.slug).toLocaleLowerCase(locale.value).includes(description.value.trim().toLocaleLowerCase(locale.value)) &&
    (starred.value !== '1' || favorites.isFavorite(game.slug)) &&
    (fresh.value !== '1' || !recentGames.value.includes(game.slug)) &&
    (!genreFilter.value || genreFilter.value === genre(game.slug)) &&
    (ranked.value !== '1' || getScoreRule(game.slug)));
  if (sort.value === '1') matches.sort((a,b) => gameTitle(a.slug).localeCompare(gameTitle(b.slug), locale.value));
  return { dimension: group.dimension, games: matches };
}).filter(group => group.games.length));
const count = computed(() => groups.value.reduce((total, group) => total + group.games.length, 0));
const recent = computed(() => recentGames.value.filter(slug => games.some(game => isInternalGame(game) && game.slug === slug)));
const internalMatches = computed(() => groups.value.flatMap(group => group.games).filter(isInternalGame));
function randomGame() {
  const matches = internalMatches.value;
  if (matches.length) void router.push('/games/' + matches[Math.floor(Math.random() * matches.length)].slug);
}
</script>

<template>
  <div class="home-page pt-50px" :class="{ compact }">
    <div class="grid-wrapper">
      <div class="grid game-grid-placeholder" aria-hidden="true" />
      <div class="catalog-controls">
        <label>{{ labels[0] }} <input id="game-title-search" v-model="title" type="search"></label>
        <label>{{ labels[1] }} <input v-model="description" type="search"></label>
        <label>{{ labels[2] }} <select v-model="genreFilter"><option value="">{{ labels[3] }}</option><option v-for="(item,index) in genres" :key="item" :value="item">{{ labels[index+4] }}</option></select></label>
        <label>{{ labels[8] }} <select v-model="dimension"><option value="">{{ labels[3] }}</option><option value="2d">2D</option><option value="3d">3D</option></select></label>
        <label><input v-model="ranked" type="checkbox" true-value="1" false-value=""> {{ labels[9] }}</label>
        <label><input v-model="sort" type="checkbox" true-value="1" false-value=""> {{ labels[10] }}</label>
        <label><input v-model="starred" type="checkbox" true-value="1" false-value=""> {{ extra[0] }}</label>
        <label><input v-model="fresh" type="checkbox" true-value="1" false-value=""> {{ extra[1] }}</label>
        <label><input v-model="compact" type="checkbox"> {{ extra[4] }}</label>
        <button type="button" :disabled="!filterKeys.some(key => route.query[key])" @click="resetFilters">{{ extra[2] }}</button>
        <button type="button" :disabled="!internalMatches.length" @click="randomGame">{{ labels[11] }}</button>
      </div>
      <output>{{ extra[3] }} · {{ count }}</output>
      <p v-if="!groups.length" role="status">{{ labels[14] }}</p>
      <section v-if="recent.length && fresh !== '1'"><h3>{{ labels[12] }}</h3><div class="catalog-controls">
        <RouterLink :to="'/games/'+recent[0]">{{ labels[13] }}</RouterLink>
        <RouterLink v-for="slug in recent" :key="slug" :to="'/games/'+slug">{{ gameTitle(slug) }}</RouterLink>
      </div></section>
      <section v-if="favoriteGames.length && !filterKeys.some(key => route.query[key])">
        <h3>{{ copy.favorites }}</h3>
        <div class="game-grid">
        <component
          :is="isExternalGame(game) ? 'a' : RouterLink"
          v-for="game in favoriteGames"
          :key="game.slug"
          class="game-card"
          v-bind="isExternalGame(game) ? { href: game.href } : { to: `/games/${game.slug}` }"
        >
          <div class="c-card"><div class="card-top"><GameIcon :slug="game.slug" /><button class="card-favorite" :class="{ active: favorites.isFavorite(game.slug) }" type="button" @click.prevent.stop="favorites.toggleFavorite(game.slug)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 21.35-1.45-1.32C5.4 15.36 2 12.27 2 8.5 2 5.41 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.08C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.41 22 8.5c0 3.77-3.4 6.86-8.55 11.53L12 21.35Z" /></svg></button></div><div class="card-title">{{ gameTitle(game.slug) }}</div><div class="card-description">{{ gameDescription(game.slug) }}</div></div>
        </component>
        </div>
      </section>

      <section v-for="group in groups" :key="group.dimension" :aria-labelledby="`home-${group.dimension}`">
        <h3 :id="`home-${group.dimension}`">{{ copy.dimensions[group.dimension] }}</h3>
        <div class="game-grid">
        <component
          :is="isExternalGame(game) ? 'a' : RouterLink"
          v-for="game in group.games"
          :key="game.slug"
          class="game-card"
          v-bind="isExternalGame(game) ? { href: game.href } : { to: `/games/${game.slug}` }"
        >
          <div class="c-card"><div class="card-top"><GameIcon :slug="game.slug" /><button class="card-favorite" :class="{ active: favorites.isFavorite(game.slug) }" type="button" :aria-label="copy.favorites" @click.prevent.stop="favorites.toggleFavorite(game.slug)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 21.35-1.45-1.32C5.4 15.36 2 12.27 2 8.5 2 5.41 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.08C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.41 22 8.5c0 3.77-3.4 6.86-8.55 11.53L12 21.35Z" /></svg></button></div><div class="card-title">{{ gameTitle(game.slug) }}</div><div class="card-description">{{ gameDescription(game.slug) }}</div></div>
        </component>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.compact .game-grid { display:flex; flex-direction:column; gap:.25rem; }
.compact .card-description,.compact .card-top { display:none; }
.compact .c-card { min-height:0; padding:.55rem .8rem; }
.catalog-controls { display:flex; flex-wrap:wrap; align-items:center; gap:.6rem 1rem; }
.catalog-controls input,.catalog-controls select,.catalog-controls button { max-width:100%; padding:.4rem; background:var(--surface-background); color:var(--text-color); border:1px solid var(--muted-color); border-radius:.35rem; }
.catalog-controls a { color:var(--text-color); }
</style>
