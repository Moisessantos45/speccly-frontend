<script setup lang="ts">
definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const store = useWorkspaceStore();
const spaceStore = useSpaceStore();
const { currentSpace } = storeToRefs(spaceStore);

const activeSpaceName = computed(
  () =>
    currentSpace.value?.name ||
    spaceStore.formData.name ||
    store.activeSpace.name,
);
</script>

<template>
  <WorkspaceTasksView :title="`Tareas · ${activeSpaceName}`" />
</template>
