<script setup lang="ts">
import { FolderKanban, Lock } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const store = useWorkspaceStore();
const spaceStore = useSpaceStore();
const { currentSpace, isManager } = storeToRefs(spaceStore);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const activeSpaceName = computed(
  () =>
    currentSpace.value?.name ||
    spaceStore.formData.name ||
    store.activeSpace.name,
);
</script>

<template>
  <WorkspaceTasksView
    v-if="isManager"
    :space-slug="spaceSlug"
    :title="`Tareas · ${activeSpaceName}`"
  />

  <section
    v-else
    class="ui-workspace-card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
  >
    <span
      class="flex size-11 items-center justify-center rounded-full border border-border bg-canvas text-ink-muted"
    >
      <Lock class="size-5" :stroke-width="1.75" />
    </span>
    <p class="text-sm font-semibold text-ink">
      Vista reservada para administradores del Space
    </p>
    <p class="max-w-sm text-xs text-ink-muted">
      Puedes consultar y entregar tus tareas asignadas ingresando directamente desde cada módulo.
    </p>
    <NuxtLink
      :to="`/spaces/${spaceSlug}/modules`"
      class="ui-btn-primary mt-1 h-9 px-4 text-xs"
    >
      <FolderKanban class="size-3.5" :stroke-width="1.75" />
      Ir a Módulos
    </NuxtLink>
  </section>
</template>
