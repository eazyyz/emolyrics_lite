<script setup>
import { Disc, House, LogOut } from '@lucide/vue'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import brandLogo from '../assets/brand-logo-mono.png'
import { useAuthStore } from '../stores/auth.js'
import ConfirmDialog from './ConfirmDialog.vue'
import HeartIcon from './HeartIcon.vue'

const destinations = [
  { label: 'Домой', icon: House, name: 'home' },
  { label: 'Любимые треки', mobileLabel: 'Любимые', icon: HeartIcon, name: 'favorites' },
  { label: 'Плейлисты', icon: Disc, name: 'playlists' },
]

const authStore = useAuthStore()
const { user, isAuthenticated, displayName, restoring, loggingOut } = storeToRefs(authStore)
const { openAuthDialog, logout } = authStore
const logoutConfirmOpen = ref(false)

const avatarType = computed(() => user.value?.profile?.avatarType || 'initial')
const avatarValue = computed(() => user.value?.profile?.avatarValue || '')
const avatarInitial = computed(() => (displayName.value[0] || 'П').toUpperCase())

async function confirmLogout() {
  logoutConfirmOpen.value = false
  await logout()
}
</script>

<template>
  <header class="bg-black desktop:flex desktop:min-h-0 desktop:flex-col max-desktop:contents">
    <div
      class="desktop:contents max-desktop:row-start-1 max-desktop:flex max-desktop:min-h-[calc(56px+env(safe-area-inset-top,0px))]
             max-desktop:items-center max-desktop:justify-between max-desktop:gap-3 max-desktop:border-b
             max-desktop:border-divider max-desktop:px-4 max-desktop:pt-[env(safe-area-inset-top,0px)]"
    >
      <RouterLink
        :to="{ name: 'home' }"
        class="flex shrink-0 items-center focus-visible:outline-offset-[-4px] desktop:mb-1 desktop:min-h-14 desktop:pt-2 desktop:pr-6 desktop:pl-5"
      >
        <img :src="brandLogo" alt="EmoLyrics — домой" width="480" height="94" class="h-auto w-[170px] max-desktop:w-[132px]" />
      </RouterLink>

      <!-- Mobile account action -->
      <div class="hidden max-desktop:flex max-desktop:min-w-0 max-desktop:items-center max-desktop:gap-2">
        <div
          v-if="restoring"
          class="h-9 w-24 animate-pulse rounded-full bg-white/10"
          aria-label="Проверка сессии"
        />
        <template v-else-if="isAuthenticated">
          <div class="flex min-w-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1 pr-2.5 pl-1.5">
            <span
              class="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-[#6d30ff]/35 text-xs font-bold text-white"
              aria-hidden="true"
            >
              <img v-if="avatarType === 'image' && avatarValue" :src="avatarValue" alt="" class="size-full object-cover" />
              <span v-else-if="avatarType === 'emoji' && avatarValue">{{ avatarValue }}</span>
              <span v-else>{{ avatarInitial }}</span>
            </span>
            <span class="max-w-[92px] truncate text-xs font-bold text-white">{{ displayName }}</span>
          </div>
          <button
            type="button"
            class="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/[0.06]
                   text-white/80 motion-safe:transition-colors hover:border-white/35 hover:bg-white/12 hover:text-white"
            aria-label="Выйти из аккаунта"
            title="Выйти из аккаунта"
            :disabled="loggingOut"
            @click="logoutConfirmOpen = true"
          >
            <LogOut :size="16" aria-hidden="true" />
          </button>
        </template>
        <button
          v-else
          type="button"
          class="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full
                 border border-[#6d30ff] bg-[#6d30ff]/12 px-4 text-sm font-bold text-white
                 motion-safe:transition-colors hover:bg-[#6d30ff]"
          @click="openAuthDialog"
        >
          Войти
        </button>
      </div>
    </div>

    <nav
      class="grid gap-1 px-3 py-2 desktop:content-start desktop:flex-1 desktop:overflow-y-auto
             max-desktop:row-start-3 max-desktop:min-h-[60px] max-desktop:grid-cols-3
             max-desktop:border-t max-desktop:border-divider max-desktop:p-1.5
             max-desktop:pb-[calc(6px+env(safe-area-inset-bottom,0px))]"
      aria-label="Основная навигация"
    >
      <RouterLink
        v-for="destination in destinations"
        :key="destination.name"
        :to="{ name: destination.name }"
        class="flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[15px]/5 text-muted
               hover:bg-neutral-900 hover:text-white desktop:motion-safe:transition-colors desktop:hover:bg-content
               aria-[current=page]:bg-surface aria-[current=page]:font-bold aria-[current=page]:text-white
               desktop:aria-[current=page]:bg-neutral-800
               max-desktop:min-h-[46px] max-desktop:flex-col max-desktop:justify-center
               max-desktop:gap-1 max-desktop:p-1 max-desktop:text-[11px] max-desktop:leading-tight"
      >
        <span class="grid size-[18px] shrink-0 place-items-center" aria-hidden="true">
          <component :is="destination.icon" :size="18"
                     :class="{ 'desktop:scale-110': destination.name === 'favorites' }" />
        </span>
        <span :class="{ 'max-desktop:hidden': destination.mobileLabel }">{{ destination.label }}</span>
        <span v-if="destination.mobileLabel" class="hidden max-desktop:inline">{{ destination.mobileLabel }}</span>
      </RouterLink>
    </nav>

    <!-- Desktop sidebar bottom account block (EmoLyrics placement) -->
    <div class="mt-auto border-t border-white/10 p-3 max-desktop:hidden">
      <div
        v-if="restoring"
        class="flex h-11 items-center gap-2.5 rounded-xl bg-white/[0.04] px-2.5"
        aria-label="Проверка сессии"
      >
        <span class="size-8 shrink-0 animate-pulse rounded-full bg-white/12" />
        <span class="h-3.5 flex-1 animate-pulse rounded bg-white/12" />
      </div>

      <div
        v-else-if="isAuthenticated"
        class="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2"
      >
        <span
          class="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-purple-400/35
                 bg-[#6d30ff]/25 text-sm font-bold text-white"
          aria-hidden="true"
        >
          <img v-if="avatarType === 'image' && avatarValue" :src="avatarValue" alt="" class="size-full object-cover" />
          <span v-else-if="avatarType === 'emoji' && avatarValue">{{ avatarValue }}</span>
          <span v-else>{{ avatarInitial }}</span>
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm/tight font-bold text-white">{{ displayName }}</p>
          <p v-if="user?.email" class="mt-0.5 truncate text-xs/tight text-muted">{{ user.email }}</p>
        </div>
        <button
          type="button"
          class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted
                 motion-safe:transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Выйти из аккаунта"
          title="Выйти из аккаунта"
          :disabled="loggingOut"
          @click="logoutConfirmOpen = true"
        >
          <LogOut :size="16" aria-hidden="true" />
        </button>
      </div>

      <button
        v-else
        type="button"
        class="flex h-10 w-full cursor-pointer items-center justify-center rounded-full
               border-[1.5px] border-[#6d30ff] bg-[#6d30ff]/10 text-[15px] font-bold text-white
               motion-safe:transition-all hover:bg-[#6d30ff] hover:shadow-[0_4px_18px_rgba(109,48,255,0.4)]"
        @click="openAuthDialog"
      >
        Войти
      </button>
    </div>

    <ConfirmDialog
      :open="logoutConfirmOpen"
      title="Выйти из аккаунта?"
      message="Вы действительно хотите выйти из своей учётной записи на этом устройстве?"
      confirm-label="Выйти"
      busy-label="Выход…"
      :busy="loggingOut"
      danger
      @confirm="confirmLogout"
      @cancel="logoutConfirmOpen = false"
    />
  </header>
</template>
