import { createRouter, createWebHistory } from 'vue-router'
import FavoritesView from './views/FavoritesView.vue'
import HomeView from './views/HomeView.vue'
import ListenPlaylistView from './views/ListenPlaylistView.vue'
import ListenView from './views/ListenView.vue'
import PlaylistsView from './views/PlaylistsView.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/search', redirect: { name: 'home' } },
    { path: '/listen', name: 'listen', component: ListenView },
    { path: '/listen/playlist', name: 'listen-playlist', component: ListenPlaylistView },
    { path: '/player/:trackId?', redirect: { name: 'home' } },
    { path: '/favorites', name: 'favorites', component: FavoritesView },
    { path: '/playlists', name: 'playlists', component: PlaylistsView },
  ],
})
