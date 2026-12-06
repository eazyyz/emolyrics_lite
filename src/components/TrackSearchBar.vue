<script setup>
import { Search } from '@lucide/vue'
</script>

<template>
  <div class="search-toolbar" role="search" aria-label="Поиск музыки">
    <label class="search-field">
      <Search :size="17" aria-hidden="true" />
      <input
        type="search"
        aria-label="Поиск трека или исполнителя"
        placeholder="Поиск трека или исполнителя..."
        title="Поиск пока недоступен"
        disabled
      />
    </label>
  </div>
</template>

<style scoped>
.search-toolbar {
  display: grid;
  place-items: center;
  min-height: 60px;
  padding-inline: var(--content-gutter);
  background: rgba(11, 7, 23, 0.4);
  backdrop-filter: blur(16px);
}

.search-field {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 520px;
  height: 40px;
  padding-inline: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.55);
}

.search-field svg {
  flex-shrink: 0;
}

.search-field input {
  width: 100%;
  min-width: 0;
  color: var(--text-primary);
}

.search-field input::placeholder {
  color: var(--text-secondary);
}
</style>
