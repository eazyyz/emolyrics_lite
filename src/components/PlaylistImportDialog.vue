<script setup>
import { useTemplateRef } from 'vue'

defineEmits(['close'])

const importDialog = useTemplateRef('importDialog')

defineExpose({
  show() {
    const dialog = importDialog.value
    if (dialog && !dialog.open) dialog.showModal()
  },
  hide() {
    importDialog.value?.close()
  },
})
</script>

<template>
  <dialog
    ref="importDialog"
    class="playlist-dialog"
    aria-labelledby="import-playlist-title"
    @close="$emit('close')"
  >
    <h2 id="import-playlist-title" class="mb-5 text-[22px] font-bold">Импортировать плейлист</h2>

    <label class="grid gap-2 text-sm">
      Ссылка на плейлист
      <input class="control-field text-base" type="url" placeholder="https://…" autofocus />
    </label>
    <p class="mt-3 text-sm text-muted">Импорт пока недоступен.</p>

    <div class="mt-5 flex flex-wrap justify-end gap-2">
      <button type="button" class="control-action rounded-full border-white bg-black text-white hover:bg-neutral-900"
              @click="importDialog.close()">Отмена</button>
      <button type="button" class="control-action rounded-full" disabled>Импортировать</button>
    </div>
  </dialog>
</template>
