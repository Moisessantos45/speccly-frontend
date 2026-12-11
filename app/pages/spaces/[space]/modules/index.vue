<script setup lang="ts">
import { ArrowRight, FolderKanban, Plus } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const store = useWorkspaceStore();
const spaceStore = useSpaceStore();
const { currentSpace } = storeToRefs(spaceStore);

const basePath = computed(() =>
  typeof route.params.space === "string"
    ? `/spaces/${route.params.space}`
    : `/spaces/${store.activeSpace.slug}`,
);

const activeSpaceName = computed(
  () =>
    currentSpace.value?.name ||
    spaceStore.formData.name ||
    store.activeSpace.name,
);

const filteredModules = computed(() => {
  const q = store.globalSearch.trim().toLowerCase();
  if (!q) return store.activeSpaceModules;
  return store.activeSpaceModules.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q),
  );
});

function getModuleStats(moduleId: string) {
  const list = store.getTasksByModule(moduleId);
  return {
    total: list.length,
    progress: store.getModuleProgress(moduleId),
  };
}
</script>

<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <h1 class="text-base font-semibold tracking-tight text-ink">
        Módulos · {{ activeSpaceName }}
      </h1>

      <button
        type="button"
        class="ui-btn-primary h-8 px-4 text-xs"
        @click="store.showNewModuleModal = true"
      >
        <Plus class="size-3.5" :stroke-width="2" />
        Nuevo módulo
      </button>
    </div>

    <div class="p-6">
      <div
        v-if="!filteredModules.length"
        class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border py-14 text-center"
      >
        <FolderKanban class="size-7 text-ink-muted" :stroke-width="1.5" />
        <p class="text-sm font-semibold text-ink">No hay módulos</p>
        <button
          type="button"
          class="ui-btn-primary h-9 px-4 text-xs"
          @click="store.showNewModuleModal = true"
        >
          <Plus class="size-3.5" :stroke-width="2" />
          Crear módulo
        </button>
      </div>

      <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <NuxtLink
          v-for="mod in filteredModules"
          :key="mod.id"
          :to="`${basePath}/modules/${mod.id}`"
          class="group flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5 transition-colors hover:border-ink-muted/40 hover:bg-surface"
        >
          <div>
            <div class="flex items-center justify-between gap-3">
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  class="size-2.5 shrink-0 rounded-full"
                  :class="TAG_STYLES[mod.color].dot"
                />
                <h2 class="truncate text-sm font-semibold text-ink">
                  {{ mod.name }}
                </h2>
              </div>

              <span class="shrink-0 text-2xs font-medium tabular-nums text-ink-muted">
                {{ getModuleStats(mod.id).total }} tareas
              </span>
            </div>

            <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
              {{ mod.description }}
            </p>

            <div class="mt-4 space-y-1.5">
              <div class="flex items-center justify-between text-2xs">
                <span class="text-ink-muted">Progreso</span>
                <span class="font-semibold tabular-nums text-ink">
                  {{ getModuleStats(mod.id).progress }}%
                </span>
              </div>
              <div class="h-1.5 w-full overflow-hidden rounded-full bg-border-subtle">
                <div
                  class="h-full rounded-full bg-ink transition-all duration-300"
                  :style="{ width: `${getModuleStats(mod.id).progress}%` }"
                />
              </div>
            </div>
          </div>

          <div class="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
            <div
              v-if="store.getMemberById(mod.leadId)"
              class="flex min-w-0 items-center gap-2"
            >
              <WorkspaceMemberAvatar
                :initials="store.getMemberById(mod.leadId)!.initials"
                :color="store.getMemberById(mod.leadId)!.avatarColor"
                size="xs"
              />
              <span class="truncate text-2xs text-ink-secondary">
                {{ store.getMemberById(mod.leadId)!.name }}
              </span>
            </div>

            <span
              class="inline-flex items-center gap-1 text-2xs font-semibold text-ink-secondary transition-colors group-hover:text-ink"
            >
              Abrir
              <ArrowRight class="size-3" :stroke-width="1.75" />
            </span>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
