<script setup>
import ListeningSearchPanel from '../components/ListeningSearchPanel.vue'
</script>

<template>
  <ListeningSearchPanel
    title="Поиск и импорт плейлиста"
    description="Поиск альбомов и плейлистов или импорт по ссылке"
    field-label="Поиск альбома или ссылка на плейлист"
    placeholder="Название, исполнитель или ссылка..."
    action="Загрузить плейлист"
  />
</template>
