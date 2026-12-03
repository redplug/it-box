<script setup lang="ts">
import { gameLocales, isGameLocale, type GameLocale } from '../composables/useGameLocale';

defineProps<{ menuLabel: string; homeLabel: string; searchLabel: string; languageLabel: string; locale: GameLocale }>();
const emit = defineEmits<{ toggleMenu: []; search: []; updateLocale: [value: GameLocale] }>();

function chooseLocale(event: Event) {
  const value = (event.target as HTMLSelectElement).value;
  if (isGameLocale(value)) emit('updateLocale', value);
}
</script>

<template>
  <div class="itbox-toolbar">
    <button class="c-button circle" type="button" :aria-label="menuLabel" @click="emit('toggleMenu')">
      <i class="n-icon"><svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></g></svg></i>
    </button>

    <div class="relative inline-block">
      <div>
        <RouterLink to="/" class="c-button circle" :aria-label="homeLabel">
          <i class="n-icon"><svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12H3l9-9l9 9h-2" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /><path d="M10 12h4v4h-4z" /></g></svg></i>
        </RouterLink>
      </div>
      <div class="toolbar-tooltip" />
    </div>

    <div class="itbox-search-wrap">
      <button class="c-button search-button" type="button" :aria-label="searchLabel" @click="emit('search')">
        <span class="search-content">
          <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true"><path fill="currentColor" d="M9.5 3A6.5 6.5 0 0 1 16 9.5c0 1.61-.59 3.09-1.56 4.23l.27.27h.79l5 5l-1.5 1.5l-5-5v-.79l-.27-.27A6.516 6.516 0 0 1 9.5 16A6.5 6.5 0 0 1 3 9.5A6.5 6.5 0 0 1 9.5 3m0 2C7 5 5 7 5 9.5S7 14 9.5 14S14 12 14 9.5S12 5 9.5 5Z" /></svg>
          <span class="toolbar-search-label">{{ searchLabel }}</span>
          <span class="shortcut">Cmd&nbsp;+&nbsp;K</span>
        </span>
      </button>
    </div>

    <slot name="locale">
      <div class="locale-control">
        <select class="c-select-input" :aria-label="languageLabel" :value="locale" @change="chooseLocale">
          <option v-for="(name, value) in gameLocales" :key="value" :value="value">{{ name }}</option>
        </select>
      </div>
    </slot>

    <slot name="utilities" />
  </div>
</template>

<style>
.itbox-toolbar { display:flex; width:100%; height:36px; align-items:center; justify-content:center; gap:8px; color:var(--text-color); font:14px/14px v-sans, system-ui, -apple-system, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"; }
.itbox-toolbar .c-button { display:inline-flex; height:34px; min-width:34px; align-items:center; justify-content:center; flex-shrink:0; padding:0 14px; border:0; border-radius:4px; outline:none; color:var(--text-color); background:transparent; font:14px/14px v-sans, system-ui, -apple-system, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"; cursor:pointer; }
.itbox-toolbar .c-button.circle { width:34px; padding:0; border-radius:34px; }
.itbox-toolbar .c-button:hover { background:rgba(255,255,255,.12); }
.itbox-toolbar .n-icon { display:inline-flex; width:25px; height:25px; align-items:center; justify-content:center; font-style:normal; line-height:1; }
.itbox-toolbar .n-icon svg { display:block; width:25px; height:25px; }
.itbox-search-wrap { display:flex; min-width:0; flex:1; }
.itbox-toolbar .search-button { width:100%; min-width:0; padding:0 8px; justify-content:flex-start; background:rgba(255,255,255,.08); line-height:14px; }
.itbox-toolbar .search-content { display:flex; min-width:0; align-items:center; gap:12px; color:inherit; opacity:.4; line-height:14px; }
.itbox-toolbar .toolbar-search-label { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.itbox-toolbar .search-content > svg { flex:0 0 auto; }
.itbox-toolbar .shortcut { display:none; border:1px solid currentColor; border-radius:4px; padding:3px 5px; white-space:nowrap; line-height:14px; vertical-align:middle; }
.itbox-toolbar .relative { position:relative; }
.itbox-toolbar .inline-block { display:flex; height:34px; align-items:center; line-height:0; }
.itbox-toolbar > .relative.inline-block:first-of-type .c-button { transform:translateY(-1px); }
.itbox-toolbar .locale-control { width:100px; color:var(--control-text-color); font-size:14px; line-height:normal; }
.itbox-toolbar .c-select-input { display:flex; width:100%; height:34px; align-items:center; padding:0 8px; border-radius:4px; border:1px solid transparent; color:var(--control-text-color); background:var(--control-background); font-size:14px; line-height:normal; }
.itbox-toolbar .toolbar-tooltip { position:absolute; z-index:10; display:none; }
.navbar-buttons { display:flex; align-items:center; justify-content:flex-end; gap:5px; margin:0; flex:0 0 auto; }
.utility-button { display:inline-flex; width:34px; height:34px; flex:0 0 34px; align-items:center; justify-content:center; border:0; border-radius:34px; padding:0; color:rgba(255,255,255,.82); background:transparent; font-size:14px; line-height:1; cursor:pointer; }
.utility-button svg { width:25px; height:25px; fill:none; stroke:currentColor; stroke-linecap:round; stroke-linejoin:round; stroke-width:2; }
@media (min-width:640px) { .itbox-toolbar .shortcut { display:inline; } }
</style>
