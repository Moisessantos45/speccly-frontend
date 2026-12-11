<script setup lang="ts">
import { LogOut, Moon, Sun } from "lucide-vue-next";

const store = useWorkspaceStore();
const authStore = useAuthStore();
const userStore = useUserStore();

const displayName = computed(() => {
  const first = userStore.dataForm?.firstName?.trim();
  const last = userStore.dataForm?.lastName?.trim();
  if (first || last) return `${first ?? ""} ${last ?? ""}`.trim();
  return store.currentUser.name;
});

const displayInitials = computed(() => {
  const parts = displayName.value.split(" ").filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || store.currentUser.initials
  );
});

onMounted(() => {
  store.initTheme();
});

async function handleLogout() {
  await authStore.logout();
  navigateTo("/");
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-canvas text-ink">
    <header
      class="sticky top-0 z-30 flex h-topbar shrink-0 items-center justify-between border-b border-border bg-canvas/95 px-4 backdrop-blur-xs sm:px-8"
    >
      <NuxtLink to="/spaces" class="flex items-center gap-2.5">
        <span
          class="flex size-7 items-center justify-center rounded-full bg-primary text-primary-fg shadow-ui-btn"
        >
          <span class="size-3.5 rounded-full border-2 border-current" />
        </span>
        <span class="text-sm font-semibold tracking-tight text-ink">
          Speccly
        </span>
      </NuxtLink>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-ink"
          :title="store.isDark ? 'Modo Claro' : 'Modo Oscuro'"
          @click="store.toggleDarkMode()"
        >
          <Sun v-if="store.isDark" class="size-4" :stroke-width="1.75" />
          <Moon v-else class="size-4" :stroke-width="1.75" />
        </button>

        <NuxtLink
          to="/profile"
          class="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 transition-colors hover:bg-surface-subtle"
        >
          <WorkspaceMemberAvatar
            :initials="displayInitials"
            :color="store.currentUser.avatarColor"
            size="sm"
          />
          <span class="hidden text-xs font-medium text-ink sm:inline">
            {{ displayName }}
          </span>
        </NuxtLink>

        <button
          type="button"
          class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-ink"
          title="Cerrar sesión"
          @click="handleLogout"
        >
          <LogOut class="size-4" :stroke-width="1.75" />
        </button>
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
