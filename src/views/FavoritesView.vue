<script setup>
import { RouterLink } from 'vue-router'
import HeartIcon from '../components/HeartIcon.vue'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import LibraryPageHeader from '../components/LibraryPageHeader.vue'
</script>

<template>
  <div class="library-page favorites-page">
    <LibraryPageHeader
      title="Любимые треки"
      label="Плейлист"
      description="Ваша персональная коллекция"
    >
      <template #icon><HeartIcon :size="54" /></template>
    </LibraryPageHeader>

    <LibraryEmptyState
      class="empty-favorites"
      title="У вас пока нет любимых треков."
      description="Добавляйте треки в любимые, нажимая на сердечко в плеере во время прослушивания."
    >
      <template #icon><HeartIcon :size="48" /></template>
      <template #actions>
        <RouterLink :to="{ name: 'listen' }" class="library-action">Найти музыку</RouterLink>
      </template>
    </LibraryEmptyState>
  </div>
</template>
