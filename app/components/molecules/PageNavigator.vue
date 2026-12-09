<template>
  <nav
    v-if="totalPages > 1"
    class="flex items-center justify-center gap-2 mt-6 px-2"
    aria-label="Paginación"
  >
    <button
      id="prev-page"
      type="button"
      :disabled="page <= 1"
      class="h-9 inline-flex items-center gap-1.5 bg-console-surface border border-console-border rounded-lg px-3.5 text-xs font-medium text-console-muted hover:text-console-ink hover:bg-console-bg transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-inter"
      @click="changePage(page - 1)"
    >
      <ChevronLeft :size="15" />
      <span>Anterior</span>
    </button>

    <div class="flex items-center gap-1">
      <button
        v-for="item in visiblePages"
        :key="item"
        :id="`page-${item}`"
        type="button"
        class="w-9 h-9 rounded-lg text-xs font-medium transition-colors font-inter flex items-center justify-center border"
        :class="
          item === page
            ? 'bg-console-primary-soft text-console-primary border-console-primary-mid font-semibold'
            : 'bg-console-surface border-console-border text-console-muted hover:bg-console-bg hover:text-console-ink'
        "
        @click="changePage(item)"
      >
        {{ item }}
      </button>
    </div>

    <button
      id="next-page"
      type="button"
      :disabled="page >= totalPages"
      class="h-9 inline-flex items-center gap-1.5 bg-console-surface border border-console-border rounded-lg px-3.5 text-xs font-medium text-console-muted hover:text-console-ink hover:bg-console-bg transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-inter"
      @click="changePage(page + 1)"
    >
      <span>Siguiente</span>
      <ChevronRight :size="15" />
    </button>
  </nav>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";

const props = defineProps<{
  total: number;
  page: number;
  totalPages: number;
  changePage: (page: number) => void;
}>();

const visiblePages = computed(() => {
  const total = props.totalPages;
  const current = props.page;
  const pages: number[] = [];
  const delta = 2;
  for (
    let i = Math.max(1, current - delta);
    i <= Math.min(total, current + delta);
    i++
  ) {
    pages.push(i);
  }
  return pages;
});
</script>
