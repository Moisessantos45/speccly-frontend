<script setup lang="ts">
import { Moon, Sun } from "lucide-vue-next";

const store = useWorkspaceStore();

onMounted(() => {
  store.initTheme();
});
</script>

<template>
  <div class="flex min-h-screen flex-col bg-canvas text-ink">
    <header
      class="sticky top-0 z-30 flex h-topbar shrink-0 items-center justify-between border-b border-border bg-canvas/95 px-4 backdrop-blur-xs sm:px-8"
    >
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <span
          class="flex size-7 items-center justify-center rounded-full bg-primary text-primary-fg shadow-ui-btn"
        >
          <span class="size-3.5 rounded-full border-2 border-current" />
        </span>
        <span class="text-sm font-semibold tracking-tight text-ink">
          Speccly
        </span>
      </NuxtLink>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-ink"
          :title="store.isDark ? 'Modo Claro' : 'Modo Oscuro'"
          @click="store.toggleDarkMode()"
        >
          <Sun v-if="store.isDark" class="size-4" :stroke-width="1.75" />
          <Moon v-else class="size-4" :stroke-width="1.75" />
        </button>

        <div
          class="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3"
        >
          <WorkspaceMemberAvatar
            :initials="store.currentUser.initials"
            :color="store.currentUser.avatarColor"
            size="sm"
          />
          <span class="hidden text-xs font-medium text-ink sm:inline">
            {{ store.currentUser.name }}
          </span>
        </div>
      </div>
    </header>

    <main class="flex-1 px-4 py-8 sm:px-8 lg:py-12">
      <div class="mx-auto max-w-[1080px]">
        <slot />
      </div>
    </main>

    <footer
      class="flex h-footer shrink-0 items-center justify-center border-t border-border bg-canvas px-4"
    >
      <span class="text-xs font-medium text-ink-muted">
        © 2026 Speccly
      </span>
    </footer>

    <WorkspaceNewSpaceModal />
  </div>
</template>
