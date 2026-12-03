<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, triggerRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import { creators, type Block, type SpatialSlug } from './engine';
import { useGameLocale } from '../../composables/useGameLocale';
import { finishRound, roundResult } from '../../composables/useGameRecords';
const route = useRoute();
const slug = computed(() => String(route.name) as SpatialSlug);
const { locale, gameTitle, gameDescription } = useGameLocale();
const copy = computed(
  () =>
    ({
      ko: ['새 게임', '완료', '실패', '조작 횟수', '시점 회전', '시작'],
      en: ['Restart', 'Complete', 'Round lost', 'Actions', 'Rotate view', 'Start'],
      ja: ['最初から', 'クリア', '失敗', '操作回数', '視点を回転', '開始'],
      zh: ['重新开始', '完成', '失败', '操作次数', '旋转视角', '开始'],
    })[locale.value],
);
const game = shallowRef(creators[slug.value]()),
  turns = ref(0),
  angle = ref(0),
  started = ref(false);
let frame = 0;
function animate() {
  triggerRef(game);
  frame = requestAnimationFrame(animate);
}
function start() {
  started.value = true;
  if (game.value.animate) animate();
}
function reset() {
  cancelAnimationFrame(frame);
  game.value = creators[slug.value]();
  turns.value = 0;
  angle.value = 0;
  started.value = false;
  roundResult.value = null;
}
watch(slug, reset);
onBeforeUnmount(() => cancelAnimationFrame(frame));
const finished = computed(() => game.value.won() || !!game.value.lost?.());
function play(key: string) {
  if (!started.value || finished.value || !game.value.actions().includes(key)) return;
  turns.value++;
  game.value.play(key);
  triggerRef(game);
  if (finished.value) {
    cancelAnimationFrame(frame);
    if (slug.value === 'stack-dock') finishRound(slug.value, game.value.won() ? 6 : turns.value - 1);
    else if (game.value.won()) finishRound(slug.value, turns.value);
  }
}
const faces = computed(() => {
  const blocks = game.value.blocks();
  const theta = Math.PI / 4 + (angle.value * Math.PI) / 2,
    c = Math.cos(theta),
    s = Math.sin(theta);
  function project(x: number, y: number, z: number) {
    return [200 + (x * c - y * s) * 36, 185 + (x * s + y * c) * 18 - z * 32];
  }
  function shape(b: Block) {
    const x = b.x - 1.7,
      y = b.y - 1.7,
      z = b.z;
    const outline = b.round
      ? Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)])
      : [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ];
    const base = outline.map(([i, j]) => [x + (i * b.w) / 2, y + (j * b.d) / 2]);
    const top = base.map(([a, d]) => project(a, d, z + b.h)),
      bottom = base.map(([a, d]) => project(a, d, z));
    const polygons = base.flatMap(([ax, ay], i) => {
      const j = (i + 1) % base.length;
      const [bx, by] = base[j];
      return (by - ay) * s - (bx - ax) * c > 0 ? [[bottom[i], bottom[j], top[j], top[i]].join(' ')] : [];
    });
    return {
      depth: x * s + y * c + b.z * 1.8,
      color: b.color,
      top: top.join(' '),
      sides: polygons,
      mark: b.mark,
      label: project(x, y, z + b.h),
    };
  }
  const items = blocks.map(shape).sort((a, b) => a.depth - b.depth);
  const points = items.flatMap(face => [face.top, ...face.sides].flatMap(poly => poly.split(' ').map(point => point.split(',').map(Number) as [number, number])));
  const xs = points.map(point => point[0]), ys = points.map(point => point[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const pad = 16, width = maxX - minX, height = maxY - minY, scale = Math.max(1, 120 / width, 100 / height);
  const viewWidth = width * scale + pad * 2, viewHeight = height * scale + pad * 2;
  return { items, viewBox: `${(minX + maxX - viewWidth) / 2} ${(minY + maxY - viewHeight) / 2} ${viewWidth} ${viewHeight}` };
});
</script>
<template>
  <section class="spatial">
    <h1>{{ gameTitle(slug) }}</h1>
    <p>{{ gameDescription(slug) }}</p>
    <svg :viewBox="faces.viewBox" role="img" :aria-label="gameTitle(slug)">
      <g v-for="(face, i) in faces.items" :key="i" :fill="face.color" stroke="#15283c" stroke-width=".8">
        <polygon
          v-for="(side, j) in face.sides"
          :key="j"
          :points="side"
          :style="{ filter: 'brightness(' + (0.64 + (0.22 * j) / Math.max(1, face.sides.length - 1)) + ')' }"
        />
        <polygon :points="face.top" />
        <text
          v-if="face.mark"
          :x="face.label[0]"
          :y="face.label[1] + 3"
          text-anchor="middle"
          fill="#122137"
          stroke="none"
          font-size="11"
          font-weight="bold"
        >
          {{ face.mark }}
        </text>
      </g>
    </svg>
    <output>{{ game.info() }}</output>
    <p>
      {{ copy[3] }} · {{ turns }} <strong v-if="finished">{{ game.won() ? copy[1] : copy[2] }}</strong>
    </p>
    <div v-if="started && !finished" class="moves">
      <button v-for="key in game.actions()" :key="key" :style="game.actionColor?.(key) ? { backgroundColor: game.actionColor(key) } : undefined" @click="play(key)">{{ key }}</button>
    </div>
    <button
      v-if="!started"
      @click="
        reset();
        start();
      "
    >
      {{ copy[5] }}
    </button>
    <button v-else @click="reset">{{ copy[0] }}</button>
    <button @click="angle = (angle + 1) % 4">{{ copy[4] }}</button>
  </section>
</template>
<style scoped>
.spatial {
  max-width: 36rem;
  margin: auto;
  text-align: center;
}
.spatial svg {
  display: block;
  width: 100%;
  max-height: 44vh;
  background: radial-gradient(ellipse at 50% 68%, #24445c, #101c32);
  border-radius: 1rem;
}
.spatial output {
  display: block;
  margin-top: 0.65rem;
  font-variant-numeric: tabular-nums;
}
.moves {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}
.spatial button {
  font: inherit;
  min-width: 2.75rem;
  min-height: 2.75rem;
  margin: 0.2rem;
  border-radius: 0.5rem;
  cursor: pointer;
  color: var(--text-color);
  background: var(--control-background);
  border: 1px solid var(--border-color);
}
.moves button[style] { color: #122137; border-color: #122137; }
</style>
