<script setup lang="ts">
import { ArrowLeft } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const store = useWorkspaceStore();

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const moduleId = computed(() =>
  typeof route.params.module === "string" ? route.params.module : "",
);

const currentModule = computed(() => store.getModuleById(moduleId.value));
const moduleLead = computed(() =>
  currentModule.value ? store.getMemberById(currentModule.value.leadId) : undefined,
);
const progress = computed(() =>
  currentModule.value ? store.getModuleProgress(currentModule.value.id) : 0,
);
const totalTasks = computed(() =>
  currentModule.value ? store.getTasksByModule(currentModule.value.id).length : 0,
);
</script>

<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-canvas/40 px-6 py-4"
    >
      <div class="flex min-w-0 items-center gap-3">
        <NuxtLink
          :to="`/spaces/${spaceSlug}/modules`"
          class="ui-btn-secondary size-8 shrink-0 p-0 text-ink-secondary hover:text-ink"
          title="Volver a Módulos"
        >
          <ArrowLeft class="size-4" :stroke-width="1.75" />
        </NuxtLink>

        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span
              v-if="currentModule"
              class="size-2.5 shrink-0 rounded-full"
              :class="TAG_STYLES[currentModule.color].dot"
            />
            <h1 class="truncate text-base font-semibold tracking-tight text-ink">
              {{ currentModule?.name || "Módulo" }}
            </h1>
          </div>
          <p
            v-if="currentModule?.description"
            class="mt-0.5 truncate text-xs text-ink-secondary"
          >
            {{ currentModule.description }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-4">
        <div v-if="moduleLead" class="hidden items-center gap-2 sm:flex">
          <WorkspaceMemberAvatar
            :initials="moduleLead.initials"
            :color="moduleLead.avatarColor"
            size="xs"
          />
          <span class="text-2xs font-medium text-ink-secondary">
            {{ moduleLead.name }}
          </span>
        </div>

        <div class="flex items-center gap-2.5">
          <div class="h-1.5 w-24 overflow-hidden rounded-full bg-border-subtle">
            <div
              class="h-full rounded-full bg-ink transition-all duration-300"
              :style="{ width: `${progress}%` }"
            />
          </div>
          <span class="text-xs font-semibold tabular-nums text-ink">
            {{ progress }}%
          </span>
          <span class="text-2xs tabular-nums text-ink-muted">
            ({{ totalTasks }})
          </span>
        </div>
      </div>
    </div>

    <WorkspaceTasksView
      :module-id="moduleId"
      title="Tareas del módulo"
      embedded
    />
  </section>
</template>
