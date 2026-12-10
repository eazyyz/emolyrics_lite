<script setup>
import { CircleAlert, Disc, Lock, Pencil, Plus, Trash2 } from '@lucide/vue'
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import vinylArtwork from '../assets/vinyl-placeholder.webp'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import LibraryPageHeader from '../components/LibraryPageHeader.vue'
import PlaylistFormDialog from '../components/PlaylistFormDialog.vue'
import {
  createPlaylist,
  deletePlaylist,
  fetchPlaylists,
  renamePlaylist,
} from '../services/playlistsApi.js'
import { useAuthStore } from '../stores/auth.js'

const authStore = useAuthStore()
const { user, isAuthenticated, restoring } = storeToRefs(authStore)
const { openAuthDialog } = authStore

const playlists = ref([])
const loading = ref(false)
const loadError = ref('')
const loadAttempt = ref(0)

// Create / rename dialog state
const formOpen = ref(false)
const formMode = ref('create')
const editingPlaylist = ref(null)
const saving = ref(false)
const formError = ref('')

// Delete confirmation dialog state
const deletingTarget = ref(null)
const deleting = ref(false)
const deleteError = ref('')

const skeletonItems = [1, 2, 3, 4, 5, 6]

const headerDescription = computed(() => {
  if (!isAuthenticated.value || loading.value || loadError.value || !playlists.value.length) {
    return 'Ваша персональная витрина плейлистов'
  }
  return `Ваша персональная витрина плейлистов • ${formatPlaylistCount(playlists.value.length)}`
})

watch(
  [() => restoring.value, () => user.value?.id || '', () => isAuthenticated.value, loadAttempt],
  async ([isRestoring, , authed], _, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())

    if (isRestoring) {
      loadError.value = ''
      return
    }

    if (!authed) {
      playlists.value = []
      loading.value = false
      loadError.value = ''
      closeForm()
      closeDeleteDialog()
      return
    }

    loading.value = true
    loadError.value = ''

    try {
      const items = await fetchPlaylists(controller.signal)
      if (!controller.signal.aborted) {
        playlists.value = items
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        loadError.value = err?.message || 'Не удалось загрузить плейлисты.'
      }
    } finally {
      if (!controller.signal.aborted) {
        loading.value = false
      }
    }
  },
  { immediate: true },
)

function retryLoad() {
  loadAttempt.value += 1
}

function openCreateDialog() {
  formMode.value = 'create'
  editingPlaylist.value = null
  formError.value = ''
  formOpen.value = true
}

function openRenameDialog(playlist) {
  formMode.value = 'rename'
  editingPlaylist.value = playlist
  formError.value = ''
  formOpen.value = true
}

function closeForm() {
  if (saving.value) return
  formOpen.value = false
  editingPlaylist.value = null
  formError.value = ''
}

async function handleFormSubmit(title) {
  if (saving.value) return
  saving.value = true
  formError.value = ''

  try {
    if (formMode.value === 'rename' && editingPlaylist.value) {
      const updated = await renamePlaylist(editingPlaylist.value.id, title)
      playlists.value = playlists.value.map(item => (item.id === updated.id ? updated : item))
    } else {
      const created = await createPlaylist(title)
      playlists.value = [created, ...playlists.value.filter(item => item.id !== created.id)]
    }
    formOpen.value = false
    editingPlaylist.value = null
  } catch (err) {
    if (err?.status === 401) {
      formOpen.value = false
      editingPlaylist.value = null
      openAuthDialog()
      return
    }
    formError.value = err?.message || 'Не удалось сохранить плейлист. Повторите попытку.'
  } finally {
    saving.value = false
  }
}

function openDeleteDialog(playlist) {
  deletingTarget.value = playlist
  deleteError.value = ''
}

function closeDeleteDialog() {
  if (deleting.value) return
  deletingTarget.value = null
  deleteError.value = ''
}

async function confirmDelete() {
  const target = deletingTarget.value
  if (!target || deleting.value) return
  deleting.value = true
  deleteError.value = ''

  try {
    await deletePlaylist(target.id)
    playlists.value = playlists.value.filter(item => item.id !== target.id)
    deletingTarget.value = null
  } catch (err) {
    if (err?.status === 401) {
      deletingTarget.value = null
      openAuthDialog()
      return
    }
    deleteError.value = err?.message || 'Не удалось удалить плейлист. Повторите попытку.'
  } finally {
    deleting.value = false
  }
}

function pluralize(count, one, few, many) {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 19) return many
  if (mod10 === 1) return one
  if (mod10 >= 2 && mod10 <= 4) return few
  return many
}

function formatTrackCount(playlist) {
  const count = Array.isArray(playlist.tracks) ? playlist.tracks.length : (playlist.trackCount || 0)
  return `${count} ${pluralize(count, 'трек', 'трека', 'треков')}`
}

function formatPlaylistCount(count) {
  return `${count} ${pluralize(count, 'плейлист', 'плейлиста', 'плейлистов')}`
}

function getCoverSrc(playlist) {
  return playlist.artworkUrl || playlist.coverUrl || vinylArtwork
}

function handleCoverError(event) {
  const image = event.currentTarget
  if (image.getAttribute('src') !== vinylArtwork) image.src = vinylArtwork
}
</script>

<template>
  <div class="w-full">
    <LibraryPageHeader
      title="Плейлисты"
      label="Коллекция"
      :description="headerDescription"
      cover-class="desktop:border-0 desktop:bg-[linear-gradient(135deg,#1e3a8a,#3b82f6,#6d30ff)]"
    >
      <template #icon><Disc :size="54" :stroke-width="1.8" /></template>
    </LibraryPageHeader>

    <!-- Loading skeletons (initial restore or GET /api/playlists) -->
    <section
      v-if="restoring || loading"
      aria-label="Загрузка плейлистов"
      aria-busy="true"
    >
      <p role="status" class="sr-only">Загрузка плейлистов…</p>
      <div class="mb-6 flex items-center justify-between gap-3">
        <div class="h-10 w-44 animate-pulse rounded-full bg-white/10" />
      </div>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(188px,1fr))] gap-5 max-desktop:grid-cols-2 max-desktop:gap-3">
        <div
          v-for="item in skeletonItems"
          :key="item"
          class="flex flex-col rounded-[20px] border border-white/8 bg-surface p-3.5 max-desktop:rounded-2xl max-desktop:p-2.5"
          aria-hidden="true"
        >
          <div class="mb-3 aspect-square w-full animate-pulse rounded-[14px] bg-white/[0.08]" />
          <div class="mb-2 h-4 w-4/5 animate-pulse rounded bg-white/12" />
          <div class="mt-auto flex items-center justify-between gap-2 border-t border-white/8 pt-2.5">
            <div class="h-3.5 w-16 animate-pulse rounded bg-white/[0.08]" />
            <div class="flex gap-1.5">
              <div class="size-8 animate-pulse rounded-lg bg-white/[0.08]" />
              <div class="size-8 animate-pulse rounded-lg bg-white/[0.08]" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Guest state -->
    <LibraryEmptyState
      v-else-if="!isAuthenticated"
      title="Войдите в аккаунт EmoLyrics"
      description="После входа вы сможете загружать, создавать, переименовывать и удалять свои плейлисты."
    >
      <template #icon><Lock :size="44" :stroke-width="1.8" /></template>
      <template #actions>
        <button
          type="button"
          class="control-action library-action border-white bg-white text-black"
          @click="openAuthDialog"
        >
          Войти в аккаунт
        </button>
      </template>
    </LibraryEmptyState>

    <!-- Error state -->
    <section
      v-else-if="loadError"
      class="flex flex-col items-start gap-4 rounded-2xl border border-divider bg-surface p-6 max-sm:p-5"
    >
      <div class="flex items-start gap-3">
        <CircleAlert :size="22" class="mt-0.5 shrink-0 text-red-400" aria-hidden="true" />
        <div>
          <h2 class="text-base font-bold text-white">Не удалось загрузить плейлисты</h2>
          <p role="alert" class="mt-1 text-sm text-muted">{{ loadError }}</p>
        </div>
      </div>
      <button type="button" class="control-action px-5 text-sm" @click="retryLoad">
        Повторить
      </button>
    </section>

    <!-- Empty playlists state -->
    <LibraryEmptyState
      v-else-if="!playlists.length"
      title="У вас пока нет плейлистов."
      description="Создайте свой первый плейлист — он сразу сохранится в вашем аккаунте."
    >
      <template #icon><Disc :size="48" :stroke-width="1.8" /></template>
      <template #actions>
        <button
          type="button"
          class="control-action library-action border-white bg-white text-black"
          @click="openCreateDialog"
        >
          <Plus :size="18" aria-hidden="true" />
          Создать плейлист
        </button>
      </template>
    </LibraryEmptyState>

    <!-- Playlists showcase grid (EmoLyrics style) -->
    <section v-else aria-label="Ваши плейлисты">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          class="control-action library-action border-white bg-white text-black"
          @click="openCreateDialog"
        >
          <Plus :size="18" aria-hidden="true" />
          Создать плейлист
        </button>
        <p class="text-sm text-muted">
          Всего: {{ formatPlaylistCount(playlists.length) }}
        </p>
      </div>

      <ul class="grid grid-cols-[repeat(auto-fill,minmax(188px,1fr))] gap-5 max-desktop:grid-cols-2 max-desktop:gap-3">
        <li
          v-for="playlist in playlists"
          :key="playlist.id"
          class="group flex min-w-0 flex-col rounded-[20px] border border-white/10 bg-surface p-3.5
                 shadow-[0_10px_24px_rgba(0,0,0,0.35)] motion-safe:transition-colors
                 hover:border-white/25 max-desktop:rounded-2xl max-desktop:p-2.5"
        >
          <div class="relative mb-3 aspect-square w-full overflow-hidden rounded-[14px] border border-white/10 bg-white/[0.04]">
            <img
              :src="getCoverSrc(playlist)"
              :alt="`Обложка плейлиста ${playlist.title}`"
              loading="lazy"
              class="size-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.03]"
              @error="handleCoverError"
            />
            <span
              class="absolute top-2 left-2 rounded-lg border border-white/20 bg-blue-500/75 px-2 py-0.5
                     text-[10px] font-bold tracking-[0.04em] text-white uppercase backdrop-blur-sm"
            >
              Мой плейлист
            </span>
          </div>

          <div class="flex min-w-0 flex-1 flex-col">
            <h2
              class="truncate text-[15px]/snug font-bold text-white"
              :title="playlist.title"
            >
              {{ playlist.title }}
            </h2>

            <div class="mt-2.5 flex items-center justify-between gap-1.5 border-t border-white/8 pt-2.5">
              <span class="min-w-0 truncate text-xs text-muted">
                {{ formatTrackCount(playlist) }}
              </span>

              <div class="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  class="grid size-8 cursor-pointer place-items-center rounded-lg border border-white/10
                         bg-white/[0.04] text-white/75 motion-safe:transition-colors
                         hover:border-white/25 hover:bg-white/12 hover:text-white"
                  :aria-label="`Переименовать плейлист «${playlist.title}»`"
                  title="Переименовать"
                  @click="openRenameDialog(playlist)"
                >
                  <Pencil :size="15" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="grid size-8 cursor-pointer place-items-center rounded-lg border border-white/10
                         bg-white/[0.04] text-white/75 motion-safe:transition-colors
                         hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-400"
                  :aria-label="`Удалить плейлист «${playlist.title}»`"
                  title="Удалить"
                  @click="openDeleteDialog(playlist)"
                >
                  <Trash2 :size="15" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </section>

    <PlaylistFormDialog
      :open="formOpen"
      :mode="formMode"
      :initial-title="editingPlaylist?.title || ''"
      :busy="saving"
      :error="formError"
      @submit="handleFormSubmit"
      @cancel="closeForm"
    />

    <ConfirmDialog
      :open="Boolean(deletingTarget)"
      title="Удалить плейлист?"
      :message="deletingTarget ? `Плейлист «${deletingTarget.title}» будет удалён из аккаунта без возможности восстановления.` : ''"
      confirm-label="Удалить"
      busy-label="Удаление…"
      :busy="deleting"
      :error="deleteError"
      danger
      @confirm="confirmDelete"
      @cancel="closeDeleteDialog"
    />
  </div>
</template>
