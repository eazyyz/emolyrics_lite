<script setup>
import { ArrowRight, Clock } from '@lucide/vue'
import { useTemplateRef } from 'vue'
import listenPlaylistIcon from '../assets/listen-playlist.png'
import listenSearchIcon from '../assets/listen-search.png'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import PlaylistImportDialog from '../components/PlaylistImportDialog.vue'

const emit = defineEmits(['focus-search'])
const importDialog = useTemplateRef('importDialog')

const listeningActions = [
  {
    id: 'search',
    activate: () => emit('focus-search'),
    title: 'Найти трек',
    description: 'Поиск по названию трека или исполнителю',
    icon: listenSearchIcon,
    theme: { '--card-accent': '109 48 255', '--card-title-end': '#c5aaff' },
  },
  {
    id: 'import',
    activate: () => importDialog.value?.show(),
    title: 'Импортировать плейлист',
    description: 'Добавление плейлиста по ссылке',
    icon: listenPlaylistIcon,
    theme: { '--card-accent': '236 72 153', '--card-title-end': '#ffa3d9' },
  },
]
</script>

<template>
  <div class="@container">
    <h1 class="mb-6 text-[32px] font-bold max-desktop:mb-5 max-desktop:text-[26px]">Главная</h1>

    <div class="mb-8 grid grid-cols-2 gap-[22px] desktop:auto-rows-fr @max-[740px]:grid-cols-1 @max-[740px]:gap-4">
      <button
        type="button"
        v-for="action in listeningActions"
        :key="action.id"
        :aria-haspopup="action.id === 'import' ? 'dialog' : undefined"
        :style="action.theme"
        @click="action.activate()"
        class="flex cursor-pointer items-center gap-[22px] rounded-3xl border border-(--control-border)
               bg-[rgb(var(--card-accent)/8%)] p-6 text-left text-white
               hover:border-(--control-border-hover) hover:bg-[rgb(var(--card-accent)/15%)]
               desktop:min-h-32 desktop:border-[rgb(var(--card-accent)/49%)] desktop:bg-[rgb(var(--card-accent)/16%)]
               desktop:hover:border-(--control-border-hover) desktop:hover:bg-[rgb(var(--card-accent)/23%)]
               @max-[740px]:gap-[18px] @max-[740px]:p-5 @max-[380px]:gap-3 @max-[380px]:p-4"
      >
        <span
          class="grid size-[68px] shrink-0 place-items-center rounded-[18px]
                 border border-[rgb(var(--card-accent)/25%)] bg-[rgb(var(--card-accent)/12%)]
                 shadow-[0_0_15px_rgb(var(--card-accent)/20%)]
                 desktop:border-[rgb(var(--card-accent)/40%)] desktop:bg-[rgb(var(--card-accent)/22%)]
                 @max-[740px]:size-[60px]"
        >
          <img :src="action.icon" alt="" width="34" height="34" class="h-auto w-[48%] brightness-0 invert" />
        </span>
        <span>
          <span
            class="mb-1.5 block bg-[linear-gradient(135deg,#fff,var(--card-title-end))] bg-clip-text
                   text-[20px] font-bold text-transparent @max-[740px]:text-lg"
          >{{ action.title }}</span>
          <span class="block text-sm/[1.35] text-muted">{{ action.description }}</span>
        </span>
        <ArrowRight :size="21" class="ml-auto shrink-0 opacity-40 desktop:opacity-65" aria-hidden="true" />
      </button>
    </div>

    <section aria-labelledby="recently-played-title">
      <h2 id="recently-played-title" class="mb-3 text-[20px] font-bold">Недавно слушали</h2>
      <LibraryEmptyState
        inline-on-desktop
        title="История прослушиваний пока пуста."
        description="Все прослушанные вами треки будут автоматически появляться здесь."
      >
        <template #icon><Clock :size="48" :stroke-width="1.8" class="desktop:size-5" /></template>
      </LibraryEmptyState>
    </section>
    <PlaylistImportDialog ref="importDialog" />
  </div>
</template>
