import { createRouter, createWebHistory } from '@ionic/vue-router';
import HomePage from '../views/HomePage.vue';
import { guardPageTransitions } from './pageTransition';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    // Pages other than the start page load on first visit; the PWA precaches their chunks.
    { path: '/components', name: 'components', component: () => import('../views/ComponentsPage.vue') },
    { path: '/settings', name: 'settings', component: () => import('../views/SettingsPage.vue') },
  ],
});

guardPageTransitions(router);

export default router;
