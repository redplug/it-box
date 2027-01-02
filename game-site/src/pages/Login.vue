<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { authConfigured, ensureProfile, safeNext, supabase } from '../auth/supabase';

const route = useRoute();
const next = safeNext(route.query.next);
const username = ref('');
const password = ref('');
const mode = ref<'login' | 'signup'>('login');
const error = ref('');
const busy = ref(false);
const loggedIn = ref(false);
const hasNext = typeof route.query.next === 'string' && route.query.next.length > 0;

function goNext() {
  window.location.href = next;
}

async function startOAuth(provider: 'google' | 'kakao') {
  if (!supabase) return;
  error.value = '';
  const { error: oauthError } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `https://game.it-box.dev/login?next=${encodeURIComponent(next)}`,
    },
  });
  if (oauthError) error.value = oauthError.message;
}

async function submit() {
  if (!supabase || busy.value) return;
  const id = username.value.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(id)) {
    error.value = '아이디는 영문 소문자·숫자·_ 3~20자예요.';
    return;
  }
  if (password.value.length < 6) {
    error.value = '비밀번호는 6자 이상이에요.';
    return;
  }
  busy.value = true;
  error.value = '';
  try {
    const email = `${id}@game.it-box.dev`;
    if (mode.value === 'signup') {
      const { data: available } = await supabase.rpc('username_available', { p_username: id });
      if (available === false) {
        error.value = '이미 사용 중인 아이디예요.';
        return;
      }
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password: password.value,
        options: { data: { username: id } },
      });
      if (signUpError) throw signUpError;
      if (data.user) await ensureProfile(data.user);
    } else {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: password.value,
      });
      if (signInError) throw signInError;
      if (data.user) await ensureProfile(data.user);
    }
    goNext();
  } catch (e) {
    error.value = e instanceof Error ? e.message : '로그인에 실패했어요.';
  } finally {
    busy.value = false;
  }
}

onMounted(async () => {
  if (!supabase) return;
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const hashError = hash.get('error_description');
  if (hashError) error.value = hashError;
  const { data } = await supabase.auth.getSession();
  if (data.session?.user) {
    await ensureProfile(data.session.user);
    loggedIn.value = true;
    // next가 명시된 경우에만 자동 이동한다. /login 직접 접속 시
    // 홈으로 튕기지 않고 로그인 상태와 버튼을 보여준다.
    if (hasNext) goNext();
    return;
  }
  const provider = route.query.provider;
  if (provider === 'google' || provider === 'kakao') {
    await startOAuth(provider);
  }
});
</script>

<template>
  <div class="auth-page">
    <h1>it-box 통합 로그인</h1>
    <p class="auth-sub">한 번 로그인하면 it-box 게임 전체에서 로그인 상태가 유지돼요.</p>
    <p v-if="loggedIn">이미 로그인되어 있어요. <a href="/account">계정 관리</a> · <a href="https://game.it-box.dev/">게임 목록으로</a></p>
    <p v-if="!authConfigured" role="alert">로그인 설정이 아직 완료되지 않았어요.</p>
    <template v-else>
      <div class="auth-providers">
        <button type="button" @click="startOAuth('google')">Google로 로그인</button>
        <button type="button" @click="startOAuth('kakao')">카카오로 로그인</button>
      </div>
      <div class="auth-divider">또는 아이디로</div>
      <form class="auth-form" @submit.prevent="submit">
        <label>
          아이디
          <input v-model="username" autocomplete="username" placeholder="영문 소문자·숫자·_ 3~20자">
        </label>
        <label>
          비밀번호
          <input v-model="password" type="password" :autocomplete="mode === 'signup' ? 'new-password' : 'current-password'">
        </label>
        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
        <button type="submit" :disabled="busy">{{ mode === 'signup' ? '가입하고 시작' : '로그인' }}</button>
      </form>
      <button
        type="button"
        class="auth-switch"
        @click="mode = mode === 'login' ? 'signup' : 'login'"
      >
        {{ mode === 'login' ? '아이디가 없으면 가입하기' : '이미 아이디가 있으면 로그인' }}
      </button>
    </template>
  </div>
</template>

<style scoped>
.auth-page { max-width: 420px; margin: 2rem auto; padding: 1.5rem; }
.auth-sub { opacity: .8; }
.auth-providers { display: flex; flex-direction: column; gap: .6rem; margin: 1.2rem 0; }
.auth-providers button, .auth-form button[type="submit"] {
  padding: .8rem 1rem; font-size: 1rem; border-radius: .6rem; cursor: pointer;
  background: var(--surface-background); color: var(--text-color);
  border: 1px solid var(--muted-color);
}
.auth-divider { text-align: center; opacity: .7; margin: 1rem 0; }
.auth-form { display: flex; flex-direction: column; gap: .8rem; }
.auth-form label { display: flex; flex-direction: column; gap: .3rem; }
.auth-form input {
  padding: .7rem; font-size: 1rem; border-radius: .5rem;
  background: var(--surface-background); color: var(--text-color);
  border: 1px solid var(--muted-color);
}
.auth-error { color: #ff6b6b; }
.auth-switch { margin-top: 1rem; background: none; border: none; color: var(--text-color); text-decoration: underline; cursor: pointer; }
</style>
