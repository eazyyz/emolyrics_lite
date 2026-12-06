<script setup>
import { useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { Disc } from '@lucide/vue'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import LibraryPageHeader from '../components/LibraryPageHeader.vue'

const createDialog = useTemplateRef('createDialog')
</script>

<template>
  <div class="library-page playlists-page">
    <LibraryPageHeader
      title="Любимые плейлисты"
      label="Коллекция"
      description="Ваша персональная витрина плейлистов и альбомов"
    >
      <template #icon><Disc :size="54" :stroke-width="1.8" /></template>
    </LibraryPageHeader>

    <LibraryEmptyState
      class="empty-playlists"
      title="У вас пока нет плейлистов."
      description="Создавайте свои подборки или добавляйте готовые плейлисты в любимые."
    >
      <template #icon><Disc :size="48" :stroke-width="1.8" /></template>
      <template #actions>
        <button type="button" class="library-action" @click="createDialog.showModal()">
          Создать свой плейлист
        </button>
        <RouterLink :to="{ name: 'listen-playlist' }" class="library-action library-action-secondary">
          Импортировать по ссылке
        </RouterLink>
      </template>
    </LibraryEmptyState>

    <dialog ref="createDialog" class="playlist-dialog" aria-labelledby="create-playlist-title">
      <h2 id="create-playlist-title">Создать новый плейлист</h2>

      <label class="playlist-dialog-label">
        Название плейлиста
        <input type="text" placeholder="Например, Мой любимый микс" autofocus />
      </label>
      <p class="playlist-dialog-hint">Сохранение станет доступно после подключения аккаунта.</p>

      <div class="playlist-dialog-actions">
        <button type="button" class="library-action library-action-secondary" @click="createDialog.close()">
          Отмена
        </button>
        <button type="button" class="library-action" disabled>Создать</button>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.playlist-dialog {
  width: min(440px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 24px;
  overflow: auto;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  background: #1b142c;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
  color: var(--text-primary);
}

.playlist-dialog::backdrop {
  background: rgba(3, 3, 8, 0.65);
}

.playlist-dialog h2 {
  margin-bottom: 20px;
  font-size: 22px;
  font-weight: 700;
}

.playlist-dialog-label {
  display: grid;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 14px;
}

.playlist-dialog input {
  width: 100%;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.25);
  color: var(--text-primary);
  font-size: 16px;
}

.playlist-dialog-hint {
  margin-top: 12px;
  color: var(--text-secondary);
  font-size: 14px;
}

.playlist-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
}
</style>
