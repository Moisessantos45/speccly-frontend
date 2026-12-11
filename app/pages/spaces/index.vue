<script setup lang="ts">
import { ArrowRight, Plus, Search } from "lucide-vue-next";

definePageMeta({
  layout: "spaces",
  requiresAuth: true,
});

const store = useWorkspaceStore();
const userStore = useUserStore();
const search = ref("");

const greetingName = computed(
  () => userStore.dataForm?.firstName?.trim() || store.currentUser.name
);

const filteredSpaces = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return store.spaces;
  return store.spaces.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q)
  );
});

function getSpaceMetrics(spaceId: string) {
  const moduleCount = store.modules.filter((m) => m.spaceId === spaceId).length;
  const taskCount = store.tasks.filter((t) => t.spaceId === spaceId).length;
  return { moduleCount, taskCount };
}

function enterSpace(space: WorkspaceSpace) {
  store.selectSpace(space.id);
  navigateTo(`/spaces/${space.slug}`);
}
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-xs font-medium text-ink-muted">
          Hola, {{ greetingName }}
        </p>
        <h1 class="mt-0.5 text-xl font-semibold tracking-tight text-ink">
          Mis Spaces
        </h1>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <div
          class="flex h-9 w-48 items-center rounded-full border border-border bg-surface px-3 sm:w-56"
        >
          <Search class="size-3.5 shrink-0 text-ink-muted" :stroke-width="1.75" />
          <input
            v-model="search"
            type="text"
            placeholder="Buscar Space..."
            class="w-full bg-transparent px-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>

        <button
          type="button"
          class="ui-btn-primary h-9 px-4 text-xs"
          @click="store.showNewSpaceModal = true"
        >
          <Plus class="size-3.5" :stroke-width="2" />
          Nuevo Space
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <button
        v-for="space in filteredSpaces"
        :key="space.id"
        type="button"
        class="group flex min-h-[188px] flex-col justify-between rounded-card border border-border bg-surface p-5 text-left transition-all hover:border-ink-muted/50 hover:shadow-ui-card"
        @click="enterSpace(space)"
      >
        <div>
          <div class="flex items-center justify-between gap-3">
            <div class="flex min-w-0 items-center gap-2.5">
              <span
                class="size-2.5 shrink-0 rounded-full"
                :class="TAG_STYLES[space.color].dot"
              />
              <h2 class="truncate text-sm font-semibold text-ink">
                {{ space.name }}
              </h2>
            </div>

            <ArrowRight
              class="size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
              :stroke-width="1.75"
            />
          </div>

          <p class="mt-2.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
            {{ space.description }}
          </p>
        </div>

        <div class="mt-6 flex items-center justify-between border-t border-border-subtle pt-4">
          <div class="flex items-center gap-3 text-2xs tabular-nums text-ink-muted">
            <span>{{ getSpaceMetrics(space.id).moduleCount }} módulos</span>
            <span>·</span>
            <span>{{ getSpaceMetrics(space.id).taskCount }} tareas</span>
          </div>

          <div class="flex -space-x-1.5">
            <WorkspaceMemberAvatar
              v-for="uid in space.memberIds.slice(0, 4)"
              :key="uid"
              :initials="store.getMemberById(uid)?.initials ?? 'U'"
              :color="store.getMemberById(uid)?.avatarColor ?? 'blue'"
              size="xs"
              ring
            />
          </div>
        </div>
      </button>

      <button
        type="button"
        class="flex min-h-[188px] flex-col items-center justify-center gap-2.5 rounded-card border border-dashed border-border bg-transparent p-5 text-center transition-colors hover:border-ink-muted hover:bg-surface"
        @click="store.showNewSpaceModal = true"
      >
        <span
          class="flex size-10 items-center justify-center rounded-full border border-border bg-surface text-ink-secondary"
        >
          <Plus class="size-4" :stroke-width="1.75" />
        </span>
        <div>
          <p class="text-xs font-semibold text-ink">Crear nuevo Space</p>
          <p class="mt-0.5 text-2xs text-ink-muted">
            Agrupa módulos, tareas y equipo
          </p>
        </div>
      </button>
    </div>
  </section>
</template>
