import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { ref } from 'vue';

// 통합 로그인: game.it-box.dev(허브)에서 로그인하고, 세션을 .it-box.dev
// 쿠키에 저장해 survivor.it-box.dev 등 서브도메인과 공유한다.
// 쿠키 형식은 survivor 쪽(src/api.ts)과 반드시 같아야 한다.

const AUTH_STORAGE_KEY = 'itbox-auth';
const COOKIE_DOMAIN = '.it-box.dev';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 180;
const COOKIE_CHUNK = 2800;

function readCookie(name: string): string | null {
  for (const part of document.cookie.split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return null;
}
function writeCookie(name: string, value: string, maxAge: number): void {
  document.cookie =
    `${name}=${encodeURIComponent(value)}; Path=/; Domain=${COOKIE_DOMAIN}; ` +
    `Max-Age=${maxAge}; SameSite=Lax; Secure`;
}
const cookieStorage = {
  getItem(key: string): string | null {
    const countRaw = readCookie(`${key}.n`);
    const count = countRaw ? parseInt(countRaw, 10) : 0;
    if (!Number.isFinite(count) || count <= 0) return null;
    let out = '';
    for (let i = 0; i < count; i++) {
      const part = readCookie(`${key}.${i}`);
      if (part === null) return null;
      out += part;
    }
    return out;
  },
  setItem(key: string, value: string): void {
    const prevRaw = readCookie(`${key}.n`);
    const prev = prevRaw ? parseInt(prevRaw, 10) : 0;
    const chunks = Math.max(1, Math.ceil(value.length / COOKIE_CHUNK));
    for (let i = 0; i < chunks; i++) {
      writeCookie(`${key}.${i}`,
        value.slice(i * COOKIE_CHUNK, (i + 1) * COOKIE_CHUNK), COOKIE_MAX_AGE);
    }
    writeCookie(`${key}.n`, String(chunks), COOKIE_MAX_AGE);
    for (let i = chunks; i < prev; i++) writeCookie(`${key}.${i}`, '', 0);
  },
  removeItem(key: string): void {
    const countRaw = readCookie(`${key}.n`);
    const count = countRaw ? parseInt(countRaw, 10) : 0;
    for (let i = 0; i < count; i++) writeCookie(`${key}.${i}`, '', 0);
    writeCookie(`${key}.n`, '', 0);
  },
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const authConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = authConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: AUTH_STORAGE_KEY,
        storage: cookieStorage,
      },
    })
  : null;

/** next 허용 목록 검사: https://it-box.dev 또는 https://*.it-box.dev 만 허용 */
export function safeNext(raw: unknown): string {
  const fallback = 'https://game.it-box.dev/';
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return fallback;
    if (url.hostname === 'it-box.dev' || url.hostname.endsWith('.it-box.dev')) {
      return url.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function defaultDisplayName(user: User): string {
  const meta = user.user_metadata ?? {};
  for (const key of ['display_name', 'full_name', 'name', 'nickname', 'preferred_username', 'username']) {
    const value = meta[key];
    if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 20);
  }
  return '생존자';
}

export function providerLabel(user: User): string {
  const provider = user.app_metadata?.provider;
  if (provider === 'google') return 'Google';
  if (provider === 'kakao') return '카카오';
  return '아이디';
}

/** profiles 행이 없으면 만든다. 이메일은 저장/표시하지 않는다. */
export async function ensureProfile(user: User): Promise<string> {
  const fallbackName = defaultDisplayName(user);
  if (!supabase) return fallbackName;
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', user.id)
    .maybeSingle();
  if (!error && data) {
    return (data as { display_name?: string | null }).display_name || fallbackName;
  }
  if (error && !/display_name/.test(error.message) && error.code !== 'PGRST116') {
    return fallbackName;
  }
  const metaUsername = user.user_metadata?.username;
  const username = typeof metaUsername === 'string' && /^[a-z0-9_]{3,20}$/.test(metaUsername)
    ? metaUsername
    : `u_${user.id.replace(/-/g, '').slice(0, 12)}`;
  let { error: insertError } = await supabase
    .from('profiles')
    .insert({ id: user.id, username, display_name: fallbackName });
  if (insertError && /display_name/.test(insertError.message)) {
    ({ error: insertError } = await supabase
      .from('profiles')
      .insert({ id: user.id, username }));
  }
  if (insertError && /duplicate|unique/i.test(insertError.message)) {
    // username 충돌 시 접미사를 붙여 재시도
    await supabase.from('profiles').insert({
      id: user.id,
      username: `${username}_${user.id.replace(/-/g, '').slice(12, 16)}`,
      display_name: fallbackName,
    });
  }
  return fallbackName;
}

// ---- 전역 로그인 상태 (헤더 표시용) ----
export const authUser = ref<User | null>(null);
export const authDisplayName = ref<string>('');
let authStarted = false;

export function startAuth() {
  if (authStarted || !supabase) return;
  authStarted = true;
  const apply = async (user: User | null) => {
    authUser.value = user;
    authDisplayName.value = user ? await ensureProfile(user) : '';
  };
  void supabase.auth.getSession().then(({ data }) => apply(data.session?.user ?? null));
  supabase.auth.onAuthStateChange((_event, session) => {
    void apply(session?.user ?? null);
  });
}
