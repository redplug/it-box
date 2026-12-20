<script setup lang="ts">
defineProps<{ slug: string }>();
</script>

<template>
  <svg class="game-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
    <path v-if="slug === 'number-guessing'" d="M4 5h16v14H4zM8 9h2m4 0h2M8 13h2m4 0h2M8 17h8" />
    <path v-else-if="slug === 'number-baseball'" d="M4 5h16v14H4zM8 9h2m4 0h2M8 13h2m4 0h2M8 17h8" />
    <path
      v-else-if="slug === 'reaction'"
      d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8"
    />
    <path v-else-if="slug === '2048'" d="M5 5h14v14H5zM8 9h2m4 0h2M8 13h2m4 0h2M8 17h8" />
    <path
      v-else-if="slug === 'minesweeper'"
      d="M12 6v-3m0 18v-3M6 12H3m18 0h-3M5.6 5.6l2.2 2.2m8.4 8.4 2.2 2.2m0-12.6-2.2 2.2m-8.4 8.4-2.2 2.2M8 9h8v8H8z"
    />
    <path v-else-if="slug === 'memory-match'" d="M5 5h6v6H5zM13 13h6v6h-6zM13 5h6v6h-6zM5 13h6v6H5z" />
    <path v-else-if="slug === 'connect-four'" d="M4 5h16v14H4zM8 9h.01m4 0h.01m4 0h.01M8 14h.01m4 0h.01m4 0h.01" />
    <path v-else-if="slug === 'breakout'" d="M5 5h4v3H5zM10 5h4v3h-4zM15 5h4v3h-4zM7 17h10M12 14v-3" />
    <path v-else-if="slug === 'hangman'" d="M5 20V4h10a4 4 0 0 1 0 8H9m6 0 4 8M5 4h4" />
    <path v-else-if="slug === 'sokoban'" d="M4 4h16v16H4zM8 8h3v3H8zM13 13h3v3h-3zM10 18v-3" />
    <path v-else-if="slug === 'sudoku'" d="M4 4h16v16H4zM9.33 4v16M14.66 4v16M4 9.33h16M4 14.66h16" />
    <path v-else-if="slug === 'flappy'" d="M4 12c3-5 8-5 11-1l5-3-2 5 2 5-5-3c-3 4-8 4-11-1Z" />
    <path v-else-if="slug === 'typing'" d="M4 6h16v12H4zM7 10h.01m3 0h.01m3 0h.01m3 0h.01M7 14h10" />
    <path v-else-if="slug === 'prism-freight'" d="m4 12 4-4 4 4-4 4zm8 0h6m-3-3 3 3-3 3" />
    <path v-else-if="slug === 'orbit-runner'" d="M12 3 4 18l8-3 8 3L12 3Zm0 12v6" />
    <path v-else-if="slug === 'curling-stone'" d="M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-3-2h6v2H9V4Z" />
    <path v-else-if="slug === 'tightrope'" d="M3 16h18M12 5v11m-4-6 8-2" />
    <path v-else-if="slug === 'wind-archery'" d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9Zm0 5a4 4 0 1 1-4 4 4 4 0 0 1 4-4Z" />
    <path v-else-if="slug === 'ski-jump'" d="M3 6l8 5 10 7M12 8l3-3" />
    <path v-else-if="slug === 'slice-master'" d="M5 7h14v10H5V7Zm-2 10L21 7" />
    <path v-else-if="slug === 'laser-relay'" d="M3 12h5m8 0h5M8 7l8 10M16 7 8 17" />
    <path v-else-if="slug === 'peg-jump'" d="M5 18h14M7 15v-3m5 3V6m5 9v-3" />
    <path v-else-if="slug === 'pyramid-nim'" d="m3 19 9-5 9 5-9 3zm3-6 6-4 6 4-6 3zm3-5 3-2 3 2-3 2z" />
    <path v-else-if="slug === 'river-ferry'" d="M3 16h18l-3 4H6zm9-12v12m-5-9h10" />
    <path v-else-if="slug === 'flood-tiles'" d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z" />
    <path v-else-if="slug === 'water-jugs'" d="M4 5h6v15H4zm10 3h6v12h-6zM6 12h2m8 2h2" />
    <path v-else-if="slug === 'ridge-climb'" d="m3 19 5-7 3 3 5-9 5 13z" />
    <path v-else-if="slug === 'cannon-arc'" d="M4 18h5l3-4 3-4 4-3M4 20h16M5 16l3 2" />
    <path v-else-if="slug === 'ball-sort'" d="M4 5h4v14H4zm8 0h4v14h-4zm8 0h1v14h-1z" />
    <path v-else-if="slug === 'pipe-link'" d="M3 5h7v6H3zm11 0h7v6h-7zM3 14h7v6H3zm11 0h7v6h-7z" />
    <path v-else-if="slug === 'tower-transfer'" d="M3 20h18M6 20V8m6 12V5m6 15V8M3 17h6m-5-3h4" />
    <path v-else-if="slug === 'lunar-descent'" d="m8 13 2-7h4l2 7zm1 0-4 6m10-6 4 6M3 20h4m10 0h4" />
    <path v-else-if="slug === 'glacier-slide'" d="m3 16 5-9 4 7 3-5 6 8M4 20h15" />
    <path v-else-if="slug === 'die-stamps'" d="m3 8 9-5 9 5v9l-9 5-9-5zm0 0 9 5 9-5m-9 5v9m-4-9h.1m8 2h.1" />
    <path v-else-if="slug === 'fossil-strata'" d="m3 10 9-5 9 5-9 5zm0 4 9 5 9-5m-18 4 9 5 9-5" />
    <path v-else-if="slug === 'gear-cascade'" d="M5 9v6m-3-3h6m5-7v8m-4-4h8m2 3v7m-4-4h8" />
    <path v-else-if="slug === 'skyline-carver'" d="M3 20h18M5 20V9h4v11m1 0V4h4v16m1 0V12h4v8" />
    <path v-else-if="slug === 'torque-lab'" d="m3 8 18 2M12 9l-4 10h8zM5 8v5m14-3v5" />
    <path v-else-if="slug === 'knight-islands'" d="m5 20 2-5 6-4-5 1-2-2 5-7 4 2 3 9-1 6z" />
    <path v-else-if="slug === 'stack-dock'" d="m3 16 8-4 10 4-9 5zm1-5 7-4 9 4-8 4zm4-6 5-3 7 3-6 3z" />
    <path v-else-if="slug === 'sky-towers'" d="M4 20V9h5v11m2 0V4h5v16m2 0v-8h3v8" />
    <path v-else-if="slug === 'traffic-jam'" d="M3 4h18v16H3zm2 8h8m-2-3 3 3-3 3" />
    <path v-else-if="slug === 'cube-count'" d="m4 8 8-4 8 4-8 4zm0 0v9l8 4 8-4V8m-8 4v9" />
    <path v-else-if="slug === 'shadow-match'" d="m4 8 8-5 8 5-8 5zm0 0v9l8 4 8-4V8" />
    <path v-else-if="slug === 'rain-basin'" d="M4 19V9h4v10m4 0V5h4v14m4 0v-8h2v8M3 21h18" />
    <path v-else-if="slug === 'rail-switch'" d="M4 20V5m0 8 8-8m-8 8 8 7m0-14h8m-8 14h8" />
    <path v-else-if="slug === 'chain-blast'" d="M12 3 14 9l6 3-6 3-2 6-3-6-6-3 6-3z" />
    <path v-else-if="slug === 'shell-shuffle'" d="M4 17h5l-1-7a3 3 0 0 0-6 0zm9 0h5l-1-7a3 3 0 0 0-6 0z" />
    <path v-else-if="slug === 'elevator-dispatch'" d="M5 20V4h14v16M12 16V8m-3 3 3-3 3 3M8 19h8" />
    <path v-else-if="slug === 'pancake-sort'" d="M4 18h16M5 15h14M6 12h12M7 9h10M8 6h8" />
    <path v-else-if="slug === 'cube-net'" d="M9 3h6v6h-6zm-6 6h6v6H3zm6 0h6v6H9zm6 0h6v6h-6zm-6 6h6v6H9zm0-12h6" />
    <path v-else-if="slug === 'sum-pyramid'" d="m12 3 5 5h-4l5 5h-4l5 6H5l5-6H6l5-5H7z" />
    <path v-else-if="slug === 'marble-weigh'" d="M4 18h16M7 16 4 11h6l-3 5Zm10 0-3-5h6l-3 5ZM12 4v4m-3-2h6" />
    <path v-else-if="slug === 'robot-program'" d="M7 8h10v10H7zM9 5h6M12 5v3m-2 4h.1m3.9 0h.1M9 15h6M5 11H3m18 0h-2" />
    <path
      v-else-if="slug === 'picross-blocks'"
      d="M4 4h5v5H4zm7 0h5v5h-5zm7 0h2v5h-2zM4 11h5v5H4zm7 0h5v5h-5zm7 0h2v5h-2zM4 18h5v2H4zm7 0h5v2h-5z"
    />
    <path v-else-if="slug === 'queen-towers'" d="m12 3 2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z" />
    <path v-else-if="slug === 'sprinkler-cover'" d="M12 12v9m-4 0h8M12 12 5 6m7 6 7-6M5 6l-2 2m2-2 2 2m12-2-2 2m2-2 2 2M12 12V4m-2 2 2-2 2 2" />
    <path v-else-if="slug === 'piece-pack'" d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10-3h3v3h3v6h-6v-3h-3v-3h3z" />
    <path v-else-if="slug === 'key-doors'" d="M4 4h16v16H4zm4 8h5m0 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6m5 3h3m-3 0v3" />
    <path v-else-if="slug === 'bridge-planks'" d="M3 8h6v8H3m12-8h6v8h-6M9 12h6m-4-3 4 3-4 3" />
    <path v-else-if="slug === 'chess'" d="M12 2v5m-2-2.5h4M8.5 10a3.5 3.5 0 0 1 7 0l-1.3 3H9.8L8.5 10Zm1.3 3L8 18h8l-1.8-5M6 18h12v3H6Z" />
    <path v-else d="M5 5h14v14H5zM5 12h14M12 5v14" />
  </svg>
</template>
