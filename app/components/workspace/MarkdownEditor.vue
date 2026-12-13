<script setup lang="ts">
import {
  Bold,
  Code,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  ListChecks,
  Quote,
} from "lucide-vue-next";

const props = withDefaults(
  defineProps<{
    placeholder?: string;
    minHeight?: string;
  }>(),
  {
    placeholder:
      "Escribe la especificación de la tarea en Markdown...\n\n## Objetivos\n- [ ] Primer entregable\n- [ ] Validar pruebas",
    minHeight: "320px",
  },
);

const model = defineModel<string>({ default: "" });

type EditorMode = "write" | "split" | "preview";
const mode = ref<EditorMode>("split");
const textareaRef = ref<HTMLTextAreaElement | null>(null);

const toolbarActions = [
  { label: "Título", icon: Heading2, before: "## ", after: "", placeholder: "Sección" },
  { label: "Negrita", icon: Bold, before: "**", after: "**", placeholder: "texto" },
  { label: "Cursiva", icon: Italic, before: "_", after: "_", placeholder: "texto" },
  { label: "Lista", icon: List, before: "- ", after: "", placeholder: "Elemento" },
  { label: "Checklist", icon: ListChecks, before: "- [ ] ", after: "", placeholder: "Subtarea" },
  { label: "Cita", icon: Quote, before: "> ", after: "", placeholder: "Nota" },
  { label: "Código", icon: Code, before: "```\n", after: "\n```", placeholder: "código" },
  { label: "Enlace", icon: LinkIcon, before: "[", after: "](https://)", placeholder: "enlace" },
];

const applyFormat = (before: string, after: string, fallback: string) => {
  const el = textareaRef.value;
  if (!el) {
    model.value = `${model.value}${before}${fallback}${after}`;
    return;
  }

  const start = el.selectionStart;
  const end = el.selectionEnd;
  const current = model.value || "";
  const selected = current.slice(start, end) || fallback;

  model.value =
    current.slice(0, start) + before + selected + after + current.slice(end);

  nextTick(() => {
    el.focus();
    const cursorStart = start + before.length;
    el.setSelectionRange(cursorStart, cursorStart + selected.length);
  });
};
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-border bg-surface">
    <div
      class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-canvas/60 px-3 py-2"
    >
      <div class="flex flex-wrap items-center gap-0.5">
        <button
          v-for="item in toolbarActions"
          :key="item.label"
          type="button"
          class="flex size-7 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface hover:text-ink disabled:opacity-40"
          :disabled="mode === 'preview'"
          :title="item.label"
          @click="applyFormat(item.before, item.after, item.placeholder)"
        >
          <component :is="item.icon" class="size-3.5" :stroke-width="1.75" />
        </button>
      </div>

      <div
        class="inline-flex items-center rounded-full border border-border bg-canvas p-0.5"
      >
        <button
          v-for="tab in [
            { id: 'write', label: 'Escribir' },
            { id: 'split', label: 'Dividido' },
            { id: 'preview', label: 'Vista previa' },
          ] as const"
          :key="tab.id"
          type="button"
          class="rounded-full px-3 py-1 text-[11px] font-medium transition-all"
          :class="
            mode === tab.id
              ? 'border border-border bg-surface text-ink shadow-ui-xs'
              : 'border border-transparent text-ink-secondary hover:text-ink'
          "
          @click="mode = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div
      class="grid divide-y divide-border-subtle lg:divide-x lg:divide-y-0"
      :class="mode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'"
    >
      <div v-show="mode !== 'preview'" class="flex flex-col">
        <textarea
          ref="textareaRef"
          v-model="model"
          :placeholder="props.placeholder"
          :style="{ minHeight: props.minHeight }"
          class="h-full w-full flex-1 resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </div>

      <div
        v-show="mode !== 'write'"
        :style="{ minHeight: props.minHeight }"
        class="overflow-y-auto bg-canvas/30 p-5"
      >
        <WorkspaceMarkdownViewer
          :content="model"
          empty-text="La vista previa del Markdown aparecerá aquí..."
        />
      </div>
    </div>
  </div>
</template>
