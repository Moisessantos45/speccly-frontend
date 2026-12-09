<script setup lang="ts">
import { X } from "lucide-vue-next";

const store = useWorkspaceStore();

const name = ref("");
const description = ref("");
const color = ref<TagColor>("blue");

watch(
  () => store.showNewSpaceModal,
  (open) => {
    if (open) {
      name.value = "";
      description.value = "";
      color.value = "blue";
    }
  }
);

function handleSubmit() {
  if (!name.value.trim()) return;
  const created = store.createSpace({
    name: name.value,
    description: description.value,
    color: color.value,
  });
  navigateTo(`/spaces/${created.slug}`);
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="store.showNewSpaceModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[1px]"
        @click.self="store.showNewSpaceModal = false"
      >
        <div class="ui-modal-card w-full max-w-[360px] p-5" role="dialog" aria-modal="true">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-sm font-semibold text-ink">Nuevo Space</h2>
            <button
              type="button"
              class="flex size-7 items-center justify-center rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              @click="store.showNewSpaceModal = false"
            >
              <X class="size-4" :stroke-width="1.75" />
            </button>
          </div>

          <form class="space-y-3" @submit.prevent="handleSubmit">
            <input
              v-model="name"
              type="text"
              required
              placeholder="Nombre del Space"
              class="ui-input-pill"
            />

            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="c in TAG_COLORS"
                :key="c"
                type="button"
                class="flex size-7 items-center justify-center rounded-full border transition-transform hover:scale-105"
                :class="
                  color === c
                    ? TAG_STYLES[c].card + ' ring-2 ring-accent/30'
                    : 'border-border bg-canvas'
                "
                :title="TAG_STYLES[c].label"
                @click="color = c"
              >
                <span class="size-2.5 rounded-full" :class="TAG_STYLES[c].dot" />
              </button>
            </div>

            <textarea
              v-model="description"
              rows="3"
              placeholder="Descripción breve (opcional)"
              class="w-full resize-none rounded-textarea border border-border bg-transparent p-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />

            <button type="submit" class="ui-btn-primary h-11 w-full text-xs">
              Crear Space
            </button>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
