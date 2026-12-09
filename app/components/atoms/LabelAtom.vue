<template>
  <label
    :for="id"
    class="block text-xs font-medium text-console-muted font-inter mb-1.5"
  >
    {{ label }}
  </label>
</template>

<script setup lang="ts">
interface Props {
  label: string;
  id: string;
}
defineProps<Props>();
</script>
