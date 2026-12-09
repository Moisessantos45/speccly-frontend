<template>
  <input
    v-model="model"
    v-bind="$attrs"
    class="block w-full h-10 px-3.5 border border-console-border rounded-lg text-console-ink bg-console-surface hover:border-console-border-strong focus:bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all duration-150 caret-console-primary [&:-webkit-autofill]:[-webkit-box-shadow:0_0_0_30px_#ffffff_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a]"
  />
</template>

<script setup lang="ts">
const model = defineModel<string | number>();
</script>
