import { createRouter, createWebHistory } from '@ionic/vue-router';
import HomePage from '../views/HomePage.vue';
import SettingsPage from '../views/SettingsPage.vue';
import { guardPageTransitions } from './pageTransition';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/settings', name: 'settings', component: SettingsPage },
  ],
});

guardPageTransitions(router);

export default router;
