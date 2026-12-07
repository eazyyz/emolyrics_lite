<script setup>
import { useTemplateRef, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Disc } from '@lucide/vue'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import LibraryPageHeader from '../components/LibraryPageHeader.vue'
import PlaylistImportDialog from '../components/PlaylistImportDialog.vue'

const route = useRoute()
const router = useRouter()
const createDialog = useTemplateRef('createDialog')
const importDialog = useTemplateRef('importDialog')

watchEffect(() => {
  const dialog = importDialog.value
  if (!dialog) return
  const shouldOpen = route.name === 'playlists' && route.query.import === '1'

  if (shouldOpen) dialog.show()
  else dialog.hide()
}, { flush: 'post' })

function clearImportQuery() {
  if (route.name !== 'playlists' || route.query.import !== '1') return
  const query = { ...route.query }
  delete query.import
  router.replace({ query })
}
</script>

<template>
  <div class="w-full">
    <LibraryPageHeader
      title="Любимые плейлисты"
      label="Коллекция"
      description="Ваша персональная витрина плейлистов и альбомов"
      cover-class="min-[769px]:border-0 min-[769px]:bg-[linear-gradient(135deg,#1e3a8a,#3b82f6,#6d30ff)]"
    >
      <template #icon><Disc :size="54" :stroke-width="1.8" /></template>
    </LibraryPageHeader>

    <LibraryEmptyState
      title="У вас пока нет плейлистов."
      description="Создавайте свои подборки или добавляйте готовые плейлисты в любимые."
    >
      <template #icon><Disc :size="48" :stroke-width="1.8" /></template>
      <template #actions>
        <button type="button" class="control-action library-action border-white bg-white text-black" @click="createDialog.showModal()">
          Создать свой плейлист
        </button>
        <button type="button" aria-haspopup="dialog"
                class="control-action library-action border-white bg-black text-white hover:bg-neutral-900"
                @click="importDialog.show()">
          Импортировать по ссылке
        </button>
      </template>
    </LibraryEmptyState>

    <dialog
      ref="createDialog"
      class="playlist-dialog"
      aria-labelledby="create-playlist-title"
    >
      <h2 id="create-playlist-title" class="mb-5 text-[22px] font-bold">Создать новый плейлист</h2>

      <label class="grid gap-2 text-sm">
        Название плейлиста
        <input class="control-field text-base" type="text" placeholder="Например, Мой любимый микс" autofocus />
      </label>
      <p class="mt-3 text-sm text-muted">Сохранение станет доступно после подключения аккаунта.</p>

      <div class="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" class="control-action max-[769px]:bg-surface min-[769px]:font-normal" @click="createDialog.close()">
          Отмена
        </button>
        <button type="button" class="control-action" disabled>Создать</button>
      </div>
    </dialog>
    <PlaylistImportDialog ref="importDialog" @close="clearImportQuery" />
  </div>
</template>
