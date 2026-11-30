<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import { recordCopy as copy, validPlayerName } from '../composables/gameRecordCopy';
import { loadPlayer, playerName, updatePlayer } from '../composables/useGameRecords';

const editing = ref(false);
const pending = ref(false);
const failed = ref(false);
const draft = ref('');
const field = ref<HTMLInputElement>();
const editButton = ref<HTMLButtonElement>();
onMounted(() => loadPlayer().catch(() => {}));

async function edit() {
  draft.value = playerName.value || '';
  failed.value = false;
  editing.value = true;
  await nextTick();
  field.value?.focus();
}

async function close() {
  editing.value = false;
  await nextTick();
  editButton.value?.focus();
}

async function save() {
  if (pending.value || !validPlayerName(draft.value)) return;
  pending.value = true;
  failed.value = false;
  try {
    await updatePlayer(draft.value);
    await close();
  } catch {
    failed.value = true;
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div class="game-player">
    <template v-if="!editing">
      <span class="player-value"><strong>{{ copy.player }}</strong> · <bdi>{{ playerName || copy.guest }}</bdi></span>
      <button ref="editButton" type="button" @click="edit">{{ copy.edit }}</button>
    </template>
    <form v-else class="game-player-form" @submit.prevent="save" @keydown.escape.stop="!pending && close()">
      <label>{{ copy.player }}
        <input ref="field" v-model="draft" required autocomplete="nickname" :disabled="pending">
      </label>
      <button type="submit" :disabled="pending || !validPlayerName(draft)">{{ copy.save }}</button>
      <button type="button" :disabled="pending" @click="close">{{ copy.cancel }}</button>
      <span v-if="draft && !validPlayerName(draft)" role="status">{{ copy.nameInvalid }}</span>
      <span v-if="failed" role="alert">{{ copy.failed }}</span>
    </form>
  </div>
</template>
