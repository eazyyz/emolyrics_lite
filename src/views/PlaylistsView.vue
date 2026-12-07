<script setup>
import { useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { Disc } from '@lucide/vue'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import LibraryPageHeader from '../components/LibraryPageHeader.vue'

const createDialog = useTemplateRef('createDialog')
</script>

<template>
  <div class="w-full">
    <LibraryPageHeader
      title="Любимые плейлисты"
      label="Коллекция"
      description="Ваша персональная витрина плейлистов и альбомов"
    >
      <template #icon><Disc :size="54" :stroke-width="1.8" /></template>
    </LibraryPageHeader>

    <LibraryEmptyState
      title="У вас пока нет плейлистов."
      description="Создавайте свои подборки или добавляйте готовые плейлисты в любимые."
    >
      <template #icon><Disc :size="48" :stroke-width="1.8" /></template>
      <template #actions>
        <button type="button" class="control-action" @click="createDialog.showModal()">
          Создать свой плейлист
        </button>
        <RouterLink :to="{ name: 'listen-playlist' }" class="control-action bg-surface">
          Импортировать по ссылке
        </RouterLink>
      </template>
    </LibraryEmptyState>

    <dialog
      ref="createDialog"
      class="m-auto max-h-[calc(100dvh-2rem)] w-[min(440px,calc(100%-2rem))] overflow-auto
             rounded-2xl border border-divider bg-surface p-6 text-white backdrop:bg-black/70"
      aria-labelledby="create-playlist-title"
    >
      <h2 id="create-playlist-title" class="mb-5 text-[22px] font-bold">Создать новый плейлист</h2>

      <label class="grid gap-2 text-sm">
        Название плейлиста
        <input class="control-field text-base" type="text" placeholder="Например, Мой любимый микс" autofocus />
      </label>
      <p class="mt-3 text-sm text-muted">Сохранение станет доступно после подключения аккаунта.</p>

      <div class="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" class="control-action bg-surface" @click="createDialog.close()">
          Отмена
        </button>
        <button type="button" class="control-action" disabled>Создать</button>
      </div>
    </dialog>
  </div>
</template>
