
<template>
  <div class="flex min-h-screen flex-col bg-canvas text-ink">
    <header
      class="sticky top-0 z-30 flex h-topbar shrink-0 items-center justify-between border-b border-border bg-canvas/95 px-4 backdrop-blur-xs sm:px-8"
    >
      <NuxtLink
        :to="authenticated ? '/spaces' : '/'"
        class="flex items-center gap-2.5"
      >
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
          v-if="!authenticated && route.path !== '/login'"
          to="/login"
          class="ui-btn-primary h-9 px-3.5 text-xs"
          :class="route.path === '/' ? 'lg:hidden' : ''"
        >
          <LogIn class="size-3.5" :stroke-width="1.75" />
          Login
        </NuxtLink>

        <NuxtLink
          v-if="showSpacesButton"
          to="/spaces"
          class="ui-btn-primary h-9 px-4 text-xs"
        >
          Mis Spaces
          <ArrowRight class="size-3.5" :stroke-width="1.75" />
        </NuxtLink>

        <template v-if="authenticated">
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
        </template>
      </div>
    </header>

    <main class="flex flex-1 flex-col px-4 py-8 sm:px-8 lg:py-12">
      <div class="mx-auto flex w-full max-w-280 flex-1 flex-col">
        <slot />
      </div>
    </main>

    <footer
      class="flex h-footer shrink-0 items-center justify-center border-t border-border bg-canvas px-4"
    >
      <span class="text-xs font-medium text-ink-muted"> © 2026 Speccly </span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight, LogIn, LogOut, Moon, Sun } from "lucide-vue-next";

const route = useRoute();
const store = useWorkspaceStore();
const authStore = useAuthStore();
const userStore = useUserStore();
const { authenticated } = storeToRefs(authStore);

const displayName = computed(() => {
  const first = userStore.dataForm?.firstName?.trim();
  const last = userStore.dataForm?.lastName?.trim();
  if (first || last) return `${first ?? ""} ${last ?? ""}`.trim();
  return (
    authStore.authData?.email?.split("@")[0] ||
    userStore.dataForm?.email?.split("@")[0] ||
    "Usuario"
  );
});

const displayInitials = computed(() => {
  const parts = displayName.value.split(" ").filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
});

const showSpacesButton = computed(
  () =>
    authenticated.value &&
    authStore.authData?.fullProfile !== false &&
    (route.path === "/" || route.path === "/profile"),
);

onMounted(() => {
  store.initTheme();
});

async function handleLogout() {
  await authStore.logout();
  navigateTo("/");
}
</script>