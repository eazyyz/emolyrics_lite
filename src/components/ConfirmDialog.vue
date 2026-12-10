<script setup>
import { CircleAlert, LoaderCircle } from '@lucide/vue'
import { useId, useTemplateRef, watch } from 'vue'

const props = defineProps({
  open: Boolean,
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'Подтвердить' },
  cancelLabel: { type: String, default: 'Отмена' },
  busy: Boolean,
  busyLabel: { type: String, default: 'Выполняется…' },
  danger: Boolean,
  error: { type: String, default: '' },
})

const emit = defineEmits(['confirm', 'cancel'])
const dialog = useTemplateRef('dialog')
const titleId = useId()
const messageId = useId()

watch(() => props.open, (isOpen) => {
  const el = dialog.value
  if (!el) return
  if (isOpen && !el.open) el.showModal()
  else if (!isOpen && el.open) el.close()
}, { flush: 'post', immediate: true })

function handleCancel(event) {
  if (props.busy) {
    event?.preventDefault()
    return
  }
  emit('cancel')
}

function handleBackdropClick(event) {
  if (event.target === dialog.value) handleCancel()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="playlist-dialog p-0"
    :aria-labelledby="titleId"
    :aria-describedby="messageId"
    @cancel="handleCancel"
    @click="handleBackdropClick"
  >
    <div class="p-6 max-sm:p-5">
      <h2 :id="titleId" class="text-[20px] font-bold text-white">{{ title }}</h2>
      <p :id="messageId" class="mt-2.5 text-sm/relaxed text-muted">{{ message }}</p>

      <p
        v-if="error"
        role="alert"
        class="mt-4 flex items-center gap-2.5 rounded-xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-sm text-red-200"
      >
        <CircleAlert :size="17" class="shrink-0" aria-hidden="true" />
        <span>{{ error }}</span>
      </p>

      <div class="mt-6 flex flex-wrap justify-end gap-2.5">
        <button
          type="button"
          class="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 px-4 py-2 text-sm font-bold text-white motion-safe:transition-colors hover:bg-white/14 disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="busy"
          @click="handleCancel()"
        >
          {{ cancelLabel }}
        </button>
        <button
          type="button"
          class="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold text-white motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          :class="danger
            ? 'border-red-500/60 bg-red-600 hover:bg-red-500'
            : 'border-white bg-white text-black hover:bg-neutral-200'"
          :disabled="busy"
          @click="emit('confirm')"
        >
          <LoaderCircle v-if="busy" :size="16" class="shrink-0 motion-safe:animate-spin" aria-hidden="true" />
          <span>{{ busy ? busyLabel : confirmLabel }}</span>
        </button>
      </div>
    </div>
  </dialog>
</template>
