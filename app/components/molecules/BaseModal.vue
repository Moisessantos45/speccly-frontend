<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="hidden"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @mousedown.self="$emit('cancel')"
      >
        <div class="absolute inset-0 bg-console-ink/30 backdrop-blur-[2px]"></div>

        <Transition
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="opacity-0 scale-95 -translate-y-2"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-150 ease-in"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 -translate-y-2"
        >
          <div
            v-if="hidden"
            class="relative z-10 bg-console-surface border border-console-border rounded-2xl shadow-xl flex flex-col overflow-hidden"
            :style="{ width: width, maxWidth: '100%', maxHeight: '90vh' }"
          >
            <div
              class="flex items-center justify-between px-6 py-4 border-b border-console-border shrink-0"
            >
              <h2 class="text-base font-semibold text-console-ink tracking-tight m-0">
                {{ title }}
              </h2>
              <button
                type="button"
                @click="$emit('cancel')"
                class="w-8 h-8 rounded-lg flex items-center justify-center text-console-muted transition-colors hover:bg-console-subtle hover:text-console-ink outline-none"
                aria-label="Cerrar modal"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="2"
                  stroke="currentColor"
                  class="w-4 h-4"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div class="overflow-y-auto flex-1 p-6">
              <slot />
            </div>

            <div
              v-if="!hideFooter"
              class="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-console-border bg-console-bg/70 shrink-0"
            >
              <button
                type="button"
                @click="$emit('cancel')"
                class="h-9 px-4 rounded-lg text-xs font-medium text-console-text bg-console-surface border border-console-border transition-colors hover:bg-console-subtle outline-none"
              >
                {{ cancelLabel }}
              </button>
              <button
                type="button"
                @click="$emit('confirm')"
                :disabled="disabled"
                class="h-9 inline-flex items-center gap-2 px-4 rounded-lg text-xs font-medium text-white bg-console-primary hover:bg-console-primary-hover transition-colors shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed outline-none"
              >
                {{ confirmLabel }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
defineProps({
  hidden: { type: Boolean, default: false },
  title: { type: String, default: "" },
  cancelLabel: { type: String, default: "Cancelar" },
  confirmLabel: { type: String, default: "Aceptar" },
  hideFooter: { type: Boolean, default: false },
  width: { type: String, default: "520px" },
  disabled: { type: Boolean, default: false },
});

defineEmits(["cancel", "confirm"]);
</script>
