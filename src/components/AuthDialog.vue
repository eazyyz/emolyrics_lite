<script setup>
import { CircleAlert, Eye, EyeOff, LoaderCircle, Lock, Mail, User, X } from '@lucide/vue'
import { storeToRefs } from 'pinia'
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { useAuthStore } from '../stores/auth.js'

const authStore = useAuthStore()
const { authDialogOpen } = storeToRefs(authStore)
const { closeAuthDialog, login } = authStore

const dialog = useTemplateRef('dialog')
const emailInput = useTemplateRef('emailInput')

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const submitting = ref(false)
const errorMessage = ref('')

watch(authDialogOpen, async (isOpen) => {
  const el = dialog.value
  if (!el) return

  if (isOpen) {
    email.value = ''
    password.value = ''
    showPassword.value = false
    errorMessage.value = ''
    if (!el.open) el.showModal()
    await nextTick()
    emailInput.value?.focus()
  } else if (el.open) {
    el.close()
  }
}, { flush: 'post', immediate: true })

function handleCancel(event) {
  if (submitting.value) {
    event?.preventDefault()
    return
  }
  closeAuthDialog()
}

function handleBackdropClick(event) {
  if (event.target === dialog.value) handleCancel()
}

async function handleSubmit() {
  if (submitting.value) return

  const trimmedEmail = email.value.trim()
  if (!trimmedEmail) {
    errorMessage.value = 'Введите email аккаунта.'
    emailInput.value?.focus()
    return
  }
  if (!password.value) {
    errorMessage.value = 'Введите пароль.'
    return
  }

  submitting.value = true
  errorMessage.value = ''
  try {
    await login({ email: trimmedEmail, password: password.value })
  } catch (err) {
    errorMessage.value = err?.message || 'Не удалось войти в аккаунт.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto max-h-[calc(100dvh-2rem)] w-[min(440px,calc(100%-2rem))] overflow-y-auto overscroll-contain
           rounded-[20px] border border-violet-500/30
           bg-[linear-gradient(165deg,rgba(32,24,58,0.97)_0%,rgba(16,11,30,0.99)_100%)]
           p-0 text-white shadow-[0_24px_60px_rgba(0,0,0,0.7),0_0_40px_rgba(139,92,246,0.18)]
           backdrop:bg-[rgba(8,5,18,0.78)] backdrop:backdrop-blur-md"
    aria-labelledby="auth-dialog-title"
    @cancel="handleCancel"
    @click="handleBackdropClick"
  >
    <div class="relative px-7 pt-8 pb-6 max-sm:px-5 max-sm:pt-7 max-sm:pb-5">
      <button
        type="button"
        class="absolute top-4 right-4 grid size-9 cursor-pointer place-items-center rounded-full
               border border-white/10 bg-white/[0.06] text-white/65 motion-safe:transition-colors
               hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
        aria-label="Закрыть окно входа"
        title="Закрыть"
        :disabled="submitting"
        @click="handleCancel()"
      >
        <X :size="18" aria-hidden="true" />
      </button>

      <div class="mb-6 text-center">
        <div
          class="mx-auto mb-3.5 grid size-14 place-items-center rounded-2xl border border-purple-500/40
                 bg-[linear-gradient(135deg,rgba(139,92,246,0.35)_0%,rgba(217,70,239,0.25)_100%)]
                 text-purple-200 shadow-[0_8px_24px_rgba(139,92,246,0.25)]"
          aria-hidden="true"
        >
          <User :size="26" />
        </div>
        <h2 id="auth-dialog-title" class="text-[22px] font-bold tracking-[-0.01em] text-[#f3f0ff]">
          Вход в EmoLyrics
        </h2>
        <p class="mt-1.5 text-[13px]/relaxed text-white/60">
          Войдите, чтобы создавать и сохранять плейлисты в вашем аккаунте
        </p>
      </div>

      <div class="mb-5 flex rounded-xl border border-white/10 bg-white/5 p-1" role="tablist" aria-label="Режим входа">
        <button
          type="button"
          role="tab"
          aria-selected="true"
          class="flex-1 rounded-[9px] bg-[linear-gradient(135deg,#8b5cf6_0%,#7c3aed_100%)] px-3 py-2 text-sm font-bold text-white shadow-[0_4px_12px_rgba(124,58,237,0.35)]"
        >
          Вход
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="false"
          disabled
          title="Регистрация временно закрыта"
          class="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-[9px] px-3 py-2 text-sm font-bold text-white/55 opacity-55"
        >
          <span>Регистрация</span>
          <span class="rounded-full border border-purple-400/35 bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-purple-300 uppercase">
            Скоро
          </span>
        </button>
      </div>

      <div
        v-if="errorMessage"
        role="alert"
        class="mb-4 flex items-center gap-2.5 rounded-xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-[13px] text-red-200"
      >
        <CircleAlert :size="18" class="shrink-0" aria-hidden="true" />
        <span>{{ errorMessage }}</span>
      </div>

      <form class="flex flex-col gap-3.5" novalidate @submit.prevent="handleSubmit">
        <label class="flex flex-col gap-1.5">
          <span class="text-xs font-bold tracking-[0.04em] text-white/75 uppercase">Email</span>
          <span class="relative flex items-center">
            <Mail :size="17" class="pointer-events-none absolute left-3.5 text-white/40" aria-hidden="true" />
            <input
              ref="emailInput"
              v-model="email"
              type="email"
              name="email"
              autocomplete="email"
              placeholder="name@example.com"
              :disabled="submitting"
              class="w-full rounded-xl border border-white/15 bg-white/5 py-3 pr-3.5 pl-10 text-sm text-white
                     placeholder:text-white/40 motion-safe:transition-colors
                     focus:border-purple-400 focus:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
                     disabled:opacity-60"
            />
          </span>
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs font-bold tracking-[0.04em] text-white/75 uppercase">Пароль</span>
          <span class="relative flex items-center">
            <Lock :size="17" class="pointer-events-none absolute left-3.5 text-white/40" aria-hidden="true" />
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              autocomplete="current-password"
              placeholder="Ваш пароль"
              :disabled="submitting"
              class="w-full rounded-xl border border-white/15 bg-white/5 py-3 pr-11 pl-10 text-sm text-white
                     placeholder:text-white/40 motion-safe:transition-colors
                     focus:border-purple-400 focus:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
                     disabled:opacity-60"
            />
            <button
              type="button"
              class="absolute right-2 grid size-8 cursor-pointer place-items-center rounded-lg text-white/50
                     motion-safe:transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
              :title="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
              :disabled="submitting"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" :size="17" aria-hidden="true" />
              <Eye v-else :size="17" aria-hidden="true" />
            </button>
          </span>
        </label>

        <button
          type="submit"
          :disabled="submitting"
          class="mt-2 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl
                 bg-[linear-gradient(135deg,#9333ea_0%,#7c3aed_100%)] px-5 py-3 text-[15px] font-bold text-white
                 shadow-[0_6px_20px_rgba(124,58,237,0.35)] motion-safe:transition-all
                 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-65"
        >
          <LoaderCircle v-if="submitting" :size="18" class="shrink-0 motion-safe:animate-spin" aria-hidden="true" />
          <span>{{ submitting ? 'Входим…' : 'Войти в аккаунт' }}</span>
        </button>
      </form>

      <div class="mt-4 border-t border-white/10 pt-3.5 text-center">
        <button
          type="button"
          :disabled="submitting"
          class="cursor-pointer text-[13px] text-white/55 motion-safe:transition-colors hover:text-white/90 hover:underline disabled:cursor-not-allowed disabled:opacity-45"
          @click="handleCancel()"
        >
          Продолжить без аккаунта
        </button>
      </div>
    </div>
  </dialog>
</template>
