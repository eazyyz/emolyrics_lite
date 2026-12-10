<script setup>
import { CircleAlert, LoaderCircle, X } from '@lucide/vue'
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'

const props = defineProps({
  open: Boolean,
  mode: {
    type: String,
    default: 'create',
    validator: value => ['create', 'rename'].includes(value),
  },
  initialTitle: { type: String, default: '' },
  busy: Boolean,
  error: { type: String, default: '' },
})

const emit = defineEmits(['submit', 'cancel'])

const dialog = useTemplateRef('dialog')
const input = useTemplateRef('input')
const titleId = useId()
const errorId = useId()

const name = ref('')
const validationError = ref('')

const isRename = computed(() => props.mode === 'rename')
const heading = computed(() => (isRename.value ? 'Переименовать плейлист' : 'Создать плейлист'))
const submitLabel = computed(() => (isRename.value ? 'Сохранить' : 'Создать'))
const busyLabel = computed(() => (isRename.value ? 'Сохранение…' : 'Создание…'))
const displayedError = computed(() => validationError.value || props.error)

watch(() => props.open, async (isOpen) => {
  const el = dialog.value
  if (!el) return

  if (isOpen) {
    name.value = props.initialTitle || ''
    validationError.value = ''
    if (!el.open) el.showModal()
    await nextTick()
    input.value?.focus()
    if (isRename.value) input.value?.select()
  } else if (el.open) {
    el.close()
  }
}, { flush: 'post', immediate: true })

watch(name, (value) => {
  if (validationError.value && value.trim()) {
    validationError.value = ''
  }
})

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

function handleSubmit() {
  if (props.busy) return
  const trimmed = name.value.trim()
  if (!trimmed) {
    validationError.value = 'Введите название плейлиста. Пустое название или одни пробелы не подходят.'
    input.value?.focus()
    return
  }
  validationError.value = ''
  emit('submit', trimmed)
}
</script>

<template>
  <dialog
    ref="dialog"
    class="playlist-dialog p-0"
    :aria-labelledby="titleId"
    @cancel="handleCancel"
    @click="handleBackdropClick"
  >
    <div class="p-6 max-sm:p-5">
      <div class="mb-5 flex items-center justify-between gap-3">
        <h2 :id="titleId" class="text-[22px] font-bold text-white max-sm:text-[20px]">{{ heading }}</h2>
        <button
          type="button"
          class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-white/60
                 motion-safe:transition-colors hover:bg-white/10 hover:text-white
                 disabled:cursor-not-allowed disabled:opacity-45"
          aria-label="Закрыть"
          title="Закрыть"
          :disabled="busy"
          @click="handleCancel()"
        >
          <X :size="18" aria-hidden="true" />
        </button>
      </div>

      <form novalidate @submit.prevent="handleSubmit">
        <label class="grid gap-2 text-sm text-white/85">
          <span>Название плейлиста</span>
          <input
            ref="input"
            v-model="name"
            type="text"
            name="title"
            maxlength="100"
            autocomplete="off"
            placeholder="Например, Мой любимый микс"
            :disabled="busy"
            :aria-invalid="Boolean(displayedError)"
            :aria-describedby="displayedError ? errorId : undefined"
            class="control-field text-base"
          />
        </label>

        <p
          v-if="displayedError"
          :id="errorId"
          role="alert"
          class="mt-3 flex items-center gap-2.5 rounded-xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-sm text-red-200"
        >
          <CircleAlert :size="17" class="shrink-0" aria-hidden="true" />
          <span>{{ displayedError }}</span>
        </p>

        <div class="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            class="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-white/15
                   bg-white/8 px-4 py-2 text-sm font-bold text-white motion-safe:transition-colors
                   hover:bg-white/14 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="busy"
            @click="handleCancel()"
          >
            Отмена
          </button>
          <button
            type="submit"
            class="control-action px-5 text-sm"
            :disabled="busy"
          >
            <LoaderCircle v-if="busy" :size="16" class="shrink-0 motion-safe:animate-spin" aria-hidden="true" />
            <span>{{ busy ? busyLabel : submitLabel }}</span>
          </button>
        </div>
      </form>
    </div>
  </dialog>
</template>
