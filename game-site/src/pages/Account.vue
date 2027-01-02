<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { User } from '@supabase/supabase-js';
import {
  authConfigured,
  authDisplayName,
  ensureProfile,
  providerLabel,
  safeNext,
  supabase,
} from '../auth/supabase';

const route = useRoute();
const next = safeNext(route.query.next);
const user = ref<User | null>(null);
const displayName = ref('');
const provider = ref('');
const error = ref('');
const saved = ref(false);
const busy = ref(false);

onMounted(async () => {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  user.value = data.session?.user ?? null;
  if (user.value) {
    provider.value = providerLabel(user.value);
    displayName.value = await ensureProfile(user.value);
  }
});

async function saveName() {
  if (!supabase || !user.value || busy.value) return;
  const name = displayName.value.trim();
  if (name.length < 2 || name.length > 20) {
    error.value = '디스플레이네임은 2~20자예요.';
    return;
  }
  busy.value = true;
  error.value = '';
  saved.value = false;
  try {
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ display_name: name, updated_at: new Date().toISOString() })
      .eq('id', user.value.id);
    if (updateError) throw updateError;
    await supabase.auth.updateUser({ data: { display_name: name } });
    authDisplayName.value = name;
    saved.value = true;
  } catch (e) {
    error.value = e instanceof Error ? e.message : '저장에 실패했어요.';
  } finally {
    busy.value = false;
  }
}

async function logout() {
  if (!supabase) return;
  await supabase.auth.signOut();
  window.location.href = next;
}
</script>

<template>
  <div class="auth-page">
    <h1>계정</h1>
    <p v-if="!authConfigured" role="alert">로그인 설정이 아직 완료되지 않았어요.</p>
    <template v-else-if="user">
      <p>로그인 제공자: {{ provider }}</p>
      <form class="auth-form" @submit.prevent="saveName">
        <label>
          디스플레이네임 (랭킹·화면에 보이는 이름)
          <input v-model="displayName" maxlength="20">
        </label>
        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
        <p v-if="saved" role="status">저장됐어요.</p>
        <button type="submit" :disabled="busy">이름 저장</button>
      </form>
      <div class="auth-actions">
        <a :href="next">돌아가기</a>
        <button type="button" @click="logout">로그아웃</button>
      </div>
    </template>
    <template v-else>
      <p>로그인이 필요해요.</p>
      <a :href="`/login?next=${encodeURIComponent(next)}`">로그인하기</a>
    </template>
  </div>
</template>

<style scoped>
.auth-page { max-width: 420px; margin: 2rem auto; padding: 1.5rem; }
.auth-form { display: flex; flex-direction: column; gap: .8rem; margin: 1.2rem 0; }
.auth-form label { display: flex; flex-direction: column; gap: .3rem; }
.auth-form input {
  padding: .7rem; font-size: 1rem; border-radius: .5rem;
  background: var(--surface-background); color: var(--text-color);
  border: 1px solid var(--muted-color);
}
.auth-form button, .auth-actions button {
  padding: .8rem 1rem; font-size: 1rem; border-radius: .6rem; cursor: pointer;
  background: var(--surface-background); color: var(--text-color);
  border: 1px solid var(--muted-color);
}
.auth-error { color: #ff6b6b; }
.auth-actions { display: flex; gap: 1rem; align-items: center; margin-top: 1.5rem; }
</style>
