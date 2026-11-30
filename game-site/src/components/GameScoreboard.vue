<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { getScoreRule } from '../games/score-rules.mjs';
import { recordCopy as copy, validRecordText, validPlayerName } from '../composables/gameRecordCopy';
import { locale } from '../composables/useGameLocale';
import { loadScores, playerName, recordScore, roundResult, type ScoreEntry } from '../composables/useGameRecords';

const props = defineProps<{ game: string }>();
const rule = computed(() => getScoreRule(props.game)!);
const scores = ref<ScoreEntry[]>([]);
const loading = ref(true);
let requestVersion = 0;
const loadFailed = ref(false);
const pending = ref(false);
const resultState = ref<'prompt' | 'skip' | 'saved' | 'outside' | 'failed'>('prompt');
const name = ref('');
const comment = ref('');
const validComment = computed(() => validRecordText(comment.value, 60));
const heading = ref<HTMLElement>();
const result = computed(() => roundResult.value?.game === props.game ? roundResult.value : null);
const scoreLabel = (score: number) => `${score.toLocaleString(locale.value)} ${copy.value[rule.value.unit]}`;
const dateLabel = (date: string) => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));

async function refresh() {
  const version = ++requestVersion;
  loading.value = true;
  loadFailed.value = false;
  try {
    const entries = await loadScores(props.game);
    if (version === requestVersion) scores.value = entries;
  } catch {
    if (version === requestVersion) loadFailed.value = true;
  } finally {
    if (version === requestVersion) loading.value = false;
  }
}

watch(result, async value => {
  resultState.value = 'prompt';
  name.value = playerName.value || '';
  comment.value = '';
  pending.value = false;
  if (value) {
    await nextTick();
    heading.value?.focus();
  }
});
watch(playerName, (value, previous) => {
  if (!name.value || name.value === previous) name.value = value || '';
});
onMounted(refresh);

async function save() {
  const completedRound = result.value;
  if (!completedRound || pending.value || !validPlayerName(name.value) || !validComment.value) return;
  pending.value = true;
  resultState.value = 'prompt';
  try {
    const data = await recordScore(completedRound, name.value, comment.value);
    await refresh();
    if (result.value === completedRound) resultState.value = data.ranked ? 'saved' : 'outside';
  } catch {
    if (result.value === completedRound) resultState.value = 'failed';
  } finally {
    if (result.value === completedRound) pending.value = false;
  }
}
</script>

<template>
  <section class="game-scoreboard" aria-labelledby="scoreboard-title">
    <section v-if="result" class="game-round-result" aria-labelledby="game-result-title">
      <h2 id="game-result-title" ref="heading" tabindex="-1">{{ copy.result }} · {{ scoreLabel(result.score) }}</h2>
      <form v-if="resultState === 'prompt' || resultState === 'failed'" @submit.prevent="save">
        <p>{{ copy.prompt }}</p>
        <label>{{ copy.player }}
          <input v-model="name" required autocomplete="nickname" :disabled="pending">
        </label>
        <label>{{ copy.comment }}
          <input v-model="comment" :disabled="pending" :aria-invalid="!validComment">
        </label>
        <p v-if="name && !validPlayerName(name)" role="status">{{ copy.nameInvalid }}</p>
        <p class="score-count" :class="{ 'score-invalid': !validComment }">{{ Array.from(comment.trim()).length }} / 60</p>
        <div class="score-actions">
          <button type="submit" :disabled="pending || !validPlayerName(name) || !validComment">{{ copy.save }}</button>
          <button type="button" :disabled="pending" @click="resultState = 'skip'">{{ copy.skip }}</button>
        </div>
        <p v-if="resultState === 'failed'" role="alert">{{ copy.failed }}</p>
      </form>
      <p v-else-if="resultState !== 'skip'" role="status">{{ copy[resultState] }}</p>
    </section>

    <h2 id="scoreboard-title">{{ copy.leaderboard }}</h2>
    <p>{{ rule.lower ? copy.lower : copy.higher }}</p>
    <p v-if="game === 'prism-freight'">{{ copy.prism }}</p>
    <p v-if="loading" role="status">{{ copy.loading }}</p>
    <div v-else-if="loadFailed">
      <p role="status">{{ copy.failed }}</p>
      <button type="button" @click="refresh">{{ copy.retry }}</button>
    </div>
    <p v-else-if="!scores.length">{{ copy.empty }}</p>
    <ol v-else>
      <li v-for="entry in scores" :key="entry.id">
        <div class="score-entry">
          <strong><bdi>{{ entry.name }}</bdi></strong>
          <b>{{ scoreLabel(entry.score) }}</b>
          <time :datetime="entry.createdAt">{{ dateLabel(entry.createdAt) }}</time>
          <p v-if="entry.comment" dir="auto">{{ entry.comment }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>
