<template>
  <div class="flex min-h-screen bg-canvas text-ink">
    <div
      v-if="store.mobileSidebarOpen"
      class="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] lg:hidden"
      @click="store.mobileSidebarOpen = false"
    />

    <aside
      class="fixed inset-y-0 left-0 z-40 flex flex-col justify-between border-r border-border bg-canvas px-3 py-3 transition-all duration-200 lg:sticky lg:top-0 lg:h-screen"
      :class="[
        store.sidebarCollapsed ? 'lg:w-[76px]' : 'w-sidebar',
        store.mobileSidebarOpen
          ? 'translate-x-0'
          : '-translate-x-full lg:translate-x-0',
      ]"
    >
      <div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-0.5">
        <div class="flex h-10 items-center justify-between px-1.5">
          <NuxtLink
            to="/spaces"
            class="flex min-w-0 items-center gap-2 rounded-full py-1.5 pr-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
            title="Volver a Mis Spaces"
          >
            <span
              class="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink"
            >
              <ArrowLeft class="size-3.5" :stroke-width="1.75" />
            </span>
            <span v-if="!store.sidebarCollapsed" class="truncate">
              Mis Spaces
            </span>
          </NuxtLink>

          <button
            v-if="!store.sidebarCollapsed"
            type="button"
            class="hidden size-7 shrink-0 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface hover:text-ink lg:flex"
            title="Colapsar barra lateral"
            @click="store.sidebarCollapsed = true"
          >
            <ChevronLeft class="size-4" :stroke-width="1.75" />
          </button>

          <button
            type="button"
            class="flex size-7 shrink-0 items-center justify-center rounded-full text-ink-secondary hover:bg-surface lg:hidden"
            @click="store.mobileSidebarOpen = false"
          >
            <X class="size-4" :stroke-width="1.75" />
          </button>
        </div>

        <button
          v-if="store.sidebarCollapsed"
          type="button"
          class="mx-auto hidden size-8 items-center justify-center rounded-full border border-border bg-surface text-ink-secondary hover:text-ink lg:flex"
          title="Expandir barra lateral"
          @click="store.sidebarCollapsed = false"
        >
          <ChevronRight class="size-4" :stroke-width="1.75" />
        </button>

        <div
          v-if="!store.sidebarCollapsed"
          class="flex items-center gap-2.5 rounded-2xl border border-border bg-surface px-3 py-2.5"
        >
          <span
            class="size-2.5 shrink-0 rounded-full"
            :style="{ backgroundColor: activeSpaceColor }"
          />
          <span class="truncate text-xs font-semibold text-ink">
            {{ activeSpaceName }}
          </span>
        </div>

        <nav class="space-y-1">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex h-10 items-center rounded-full text-[13px] transition-all"
            :class="[
              store.sidebarCollapsed
                ? 'justify-center px-0'
                : 'justify-between px-3.5',
              isActive(item.to, item.exact)
                ? 'ui-btn-primary'
                : 'font-medium text-ink-secondary hover:bg-surface hover:text-ink',
            ]"
            :title="store.sidebarCollapsed ? item.label : undefined"
          >
            <span class="flex items-center gap-3">
              <component
                :is="item.icon"
                class="size-4 shrink-0"
                :stroke-width="1.75"
              />
              <span v-if="!store.sidebarCollapsed">{{ item.label }}</span>
            </span>

            <span
              v-if="!store.sidebarCollapsed && item.highlightCount && item.count"
              class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
              :class="
                isActive(item.to, item.exact)
                  ? 'bg-white/20 text-current dark:bg-black/15'
                  : 'bg-surface-subtle text-ink-secondary'
              "
            >
              {{ item.count }}
            </span>
          </NuxtLink>
        </nav>
      </div>

      <div class="space-y-2 border-t border-border-subtle pt-3">
        <button
          type="button"
          class="flex h-9 w-full items-center rounded-full text-[13px] font-medium text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
          :class="store.sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3'"
          title="Alternar modo oscuro"
          @click="store.toggleDarkMode()"
        >
          <Sun v-if="store.isDark" class="size-4 shrink-0" :stroke-width="1.75" />
          <Moon v-else class="size-4 shrink-0" :stroke-width="1.75" />
          <span v-if="!store.sidebarCollapsed">
            {{ store.isDark ? "Modo Claro" : "Modo Oscuro" }}
          </span>
        </button>

        <NuxtLink
          to="/profile"
          class="flex items-center rounded-full border border-border bg-surface p-1.5 transition-colors hover:bg-surface-subtle"
          :class="store.sidebarCollapsed ? 'justify-center' : 'gap-2.5 pr-3'"
        >
          <WorkspaceMemberAvatar
            :initials="displayInitials"
            :color="store.currentUser.avatarColor"
            size="md"
          />
          <div v-if="!store.sidebarCollapsed" class="min-w-0">
            <p class="truncate text-xs font-semibold text-ink">
              {{ displayName }}
            </p>
            <p class="truncate text-[10px] text-ink-muted">
              {{ displayEmail }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex h-topbar shrink-0 items-center justify-between gap-4 border-b border-border bg-canvas/95 px-4 backdrop-blur-xs lg:px-6"
      >
        <div class="flex items-center gap-2.5">
          <button
            type="button"
            class="ui-btn-secondary size-9 p-0 lg:hidden"
            @click="store.mobileSidebarOpen = true"
          >
            <Menu class="size-4" :stroke-width="1.75" />
          </button>

          <div
            class="relative flex h-9 w-48 items-center rounded-full border border-border bg-surface px-3 sm:w-64"
          >
            <Search
              class="size-3.5 shrink-0 text-ink-muted"
              :stroke-width="1.75"
            />
            <input
              ref="searchInputRef"
              v-model="store.globalSearch"
              type="text"
              placeholder="Buscar..."
              class="w-full bg-transparent px-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <kbd
              class="hidden shrink-0 rounded-full border border-border bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary sm:inline-block"
            >
              ⌘K
            </kbd>
          </div>
        </div>

        <div class="flex items-center gap-2.5">
          <div class="relative">
            <button
              type="button"
              class="relative flex size-8 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
              title="Pendientes de revisión"
              @click="showReviewPopover = !showReviewPopover"
            >
              <Bell class="size-4" :stroke-width="1.75" />
              <span
                v-if="store.pendingReviewCount > 0"
                class="absolute right-1.5 top-1.5 size-2 rounded-full bg-ink ring-2 ring-canvas"
              />
            </button>

            <div
              v-if="showReviewPopover"
              class="absolute right-0 top-10 z-40 w-72 rounded-2xl border border-border bg-surface p-3 shadow-ui-modal"
            >
              <div class="mb-2 flex items-center justify-between">
                <span class="text-xs font-semibold text-ink">
                  Por revisar ({{ pendingReviewTasks.length }})
                </span>
                <button
                  type="button"
                  class="text-2xs text-ink-muted hover:text-ink"
                  @click="showReviewPopover = false"
                >
                  Cerrar
                </button>
              </div>
              <div
                v-if="!pendingReviewTasks.length"
                class="py-4 text-center text-xs text-ink-muted"
              >
                Todo revisado.
              </div>
              <div v-else class="space-y-1.5">
                <button
                  v-for="task in pendingReviewTasks.slice(0, 4)"
                  :key="task.id"
                  type="button"
                  class="flex w-full items-start gap-2 rounded-xl border border-border-subtle bg-canvas p-2.5 text-left transition-colors hover:bg-surface-subtle"
                  @click="
                    showReviewPopover = false;
                    store.openTaskDetail(task.id);
                  "
                >
                  <span
                    class="mt-1 size-2 shrink-0 rounded-full"
                    :class="TAG_STYLES[task.color].dot"
                  />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-medium text-ink">
                      {{ task.title }}
                    </p>
                    <p class="text-[10px] text-ink-muted">
                      {{ store.getMemberById(task.assigneeId)?.name }}
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <NuxtLink to="/profile" title="Mi Perfil">
            <WorkspaceMemberAvatar
              :initials="displayInitials"
              :color="store.currentUser.avatarColor"
              size="md"
            />
          </NuxtLink>
        </div>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8">
        <div class="mx-auto max-w-[1320px]">
          <slot />
        </div>
      </main>

      <footer
        class="flex h-footer shrink-0 items-center justify-between border-t border-border bg-canvas px-4 sm:px-6"
      >
        <span class="text-xs font-medium text-ink-muted">
          © 2026 Speccly
        </span>

        <button
          type="button"
          class="ui-btn-secondary size-8 p-0 text-ink-secondary hover:text-ink"
          title="Volver arriba"
          @click="scrollToTop"
        >
          <ArrowUp class="size-3.5" :stroke-width="1.75" />
        </button>
      </footer>
    </div>

    <WorkspaceNewTaskModal />
    <WorkspaceTaskDetailDrawer />
    <WorkspaceNewModuleModal />
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft,
  ArrowUp,
  Bell,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutGrid,
  Menu,
  Moon,
  Search,
  Sun,
  Users,
  X,
} from "lucide-vue-next";

const route = useRoute();
const store = useWorkspaceStore();
const spaceStore = useSpaceStore();
const userStore = useUserStore();
const authStore = useAuthStore();
const { currentSpace } = storeToRefs(spaceStore);

const showReviewPopover = ref(false);
const searchInputRef = ref<HTMLInputElement | null>(null);

const spaceSlug = computed(() => {
  const param = route.params.space;
  return typeof param === "string" && param ? param : "";
});

const basePath = computed(() => `/spaces/${spaceSlug.value}`);

const activeSpaceName = computed(
  () =>
    currentSpace.value?.name ||
    spaceStore.formData.name ||
    store.activeSpace.name,
);

const activeSpaceColor = computed(
  () => currentSpace.value?.color || spaceStore.formData.color || "#191919",
);

const displayName = computed(() => {
  const first = userStore.dataForm?.firstName?.trim();
  const last = userStore.dataForm?.lastName?.trim();
  if (first || last) return `${first ?? ""} ${last ?? ""}`.trim();
  return store.currentUser.name;
});

const displayEmail = computed(
  () => authStore.authData?.email || store.currentUser.email,
);

const displayInitials = computed(() => {
  const parts = displayName.value.split(" ").filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || store.currentUser.initials
  );
});

const loadCurrentSpace = async (slug: string) => {
  if (!slug) return;
  store.selectSpaceBySlug(slug);
  if (currentSpace.value?.slug === slug) return;
  const cached = spaceStore.spacesList.find((s) => s.slug === slug);
  if (cached) {
    spaceStore.currentSpace = cached;
    Object.assign(spaceStore.formData, {
      id: cached.id,
      name: cached.name,
      description: cached.description,
      spaceTypeId: cached.spaceTypeId,
      color: cached.color,
    });
  }
  await spaceStore.getSpaceBySlug(slug);
};

watch(
  spaceSlug,
  (slug) => {
    loadCurrentSpace(slug);
  },
  { immediate: true },
);

const navItems = computed(() => [
  { label: "Dashboard", to: basePath.value, icon: LayoutGrid, exact: true },
  {
    label: "Módulos",
    to: `${basePath.value}/modules`,
    icon: FolderKanban,
    exact: false,
  },
  {
    label: "Tareas",
    to: `${basePath.value}/tasks`,
    icon: CheckSquare,
    count: store.pendingReviewCount > 0 ? store.pendingReviewCount : undefined,
    highlightCount: store.pendingReviewCount > 0,
    exact: false,
  },
  {
    label: "Calendario",
    to: `${basePath.value}/calendar`,
    icon: Calendar,
    exact: false,
  },
  {
    label: "Miembros",
    to: `${basePath.value}/members`,
    icon: Users,
    exact: false,
  },
]);

const pendingReviewTasks = computed(() =>
  store.activeSpaceTasks.filter(
    (t) => t.status === "in_review" || t.status === "changes_requested",
  ),
);

function isActive(path: string, exact = false) {
  if (exact) return route.path === path || route.path === `${path}/`;
  return route.path === path || route.path.startsWith(`${path}/`);
}

function scrollToTop() {
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    searchInputRef.value?.focus();
  }
}

onMounted(() => {
  store.initTheme();
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
});

watch(
  () => route.path,
  () => {
    store.mobileSidebarOpen = false;
  },
);
</script>