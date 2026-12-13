<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    content: string;
    emptyText?: string;
  }>(),
  {
    emptyText: "Sin contenido todavía.",
  },
);

const renderedHtml = computed(() => renderMarkdown(props.content));
</script>

<template>
  <div
    v-if="renderedHtml"
    class="prose prose-sm max-w-none text-ink dark:prose-invert prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-ink prose-p:leading-relaxed prose-p:text-ink-secondary prose-a:text-ink prose-a:underline prose-strong:text-ink prose-code:rounded-md prose-code:bg-surface-subtle prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-xs prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-2xl prose-pre:border prose-pre:border-border prose-pre:bg-canvas prose-blockquote:border-border prose-blockquote:text-ink-secondary prose-hr:border-border-subtle prose-li:text-ink-secondary"
    v-html="renderedHtml"
  />
  <p v-else class="text-xs italic text-ink-muted">
    {{ emptyText }}
  </p>
</template>
