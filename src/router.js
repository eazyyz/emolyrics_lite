import { createRouter, createWebHistory } from 'vue-router'
import FavoritesView from './views/FavoritesView.vue'
import HomeView from './views/HomeView.vue'
import PlayerView from './views/PlayerView.vue'
import PlaylistsView from './views/PlaylistsView.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/player/:trackId?', name: 'player', component: PlayerView },
    { path: '/favorites', name: 'favorites', component: FavoritesView },
    { path: '/playlists', name: 'playlists', component: PlaylistsView },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})
