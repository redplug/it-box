import { rememberGame } from './composables/recentGames';
import { watch } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { games, isInternalGame } from './games/registry';
import Home from './pages/Home.vue';
import Login from './pages/Login.vue';
import Account from './pages/Account.vue';
import { getSiteMetadata, locale } from './composables/useGameLocale';

const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://game.it-box.dev').replace(/\/$/, '');

export function buildGameRoutes() {
  return games.filter(isInternalGame).map(game => ({
    path: `/games/${game.slug}`,
    name: game.slug,
    component: game.component,
    meta: { title: `${game.title} | it-box 게임`, description: game.description },
  }));
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
      meta: { title: 'it-box 게임', description: '설치 없이 즐기는 간단한 무료 웹게임 모음입니다.' },
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { title: '통합 로그인 | it-box 게임', description: 'it-box 통합 로그인' },
    },
    {
      path: '/account',
      name: 'account',
      component: Account,
      meta: { title: '계정 | it-box 게임', description: 'it-box 계정 관리' },
    },
    ...buildGameRoutes(),
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

function updateDocumentMetadata(route: typeof router.currentRoute.value) {
  const slug = typeof route.name === 'string' && route.name !== 'home' ? route.name : undefined;
  const metadata = getSiteMetadata(locale.value, slug);
  const title = metadata.title;
  const description = metadata.description;
  const canonicalUrl = `${siteUrl}${route.path === '/' ? '/' : route.path}`;
  document.documentElement.lang = locale.value;
  document.title = title;
  document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
  document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
  document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', title);
  document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content', description);
}

router.afterEach((to, from, failure) => {
  if (failure) return;
  updateDocumentMetadata(to);
  if (to.path !== from.path && games.some(game => isInternalGame(game) && game.slug === to.name)) rememberGame(String(to.name));
});
watch(locale, () => updateDocumentMetadata(router.currentRoute.value));

export default router;
