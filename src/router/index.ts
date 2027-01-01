import { createRouter, createWebHistory } from 'vue-router';
import { basePath } from '@/utils/basePath';

export default createRouter({
  history: createWebHistory(basePath),
  routes: [
    // Placeholder until the real routes are converted
    { path: '/:pathMatch(.*)*', component: () => import('@/views/MigrationView.vue') },
  ],
});
