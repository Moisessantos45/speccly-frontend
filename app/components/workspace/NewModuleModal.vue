<script setup lang="ts">
import { ChevronDown, User, X } from "lucide-vue-next";

const store = useWorkspaceStore();

const name = ref("");
const description = ref("");
const color = ref<TagColor>("purple");
const leadId = ref("");

watch(
  () => store.showNewModuleModal,
  (open) => {
    if (open) {
      name.value = "";
      description.value = "";
      color.value = "purple";
      leadId.value = store.activeSpaceMembers[0]?.id || store.currentUserId;
    }
  }
);

function handleSubmit() {
  if (!name.value.trim()) return;
  store.createModule({
    name: name.value,
    description: description.value,
    color: color.value,
    leadId: leadId.value,
  });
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
        v-if="store.showNewModuleModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[1px]"
        @click.self="store.showNewModuleModal = false"
      >
        <div class="ui-modal-card w-full max-w-[360px] p-5" role="dialog" aria-modal="true">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold text-ink">Nuevo Módulo</h2>
              <p class="text-2xs text-ink-muted">
                Sección dentro de {{ store.activeSpace.name }}
              </p>
            </div>
            <button
              type="button"
              class="flex size-7 items-center justify-center rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              @click="store.showNewModuleModal = false"
            >
              <X class="size-4" :stroke-width="1.75" />
            </button>
          </div>

          <form class="space-y-3" @submit.prevent="handleSubmit">
            <input
              v-model="name"
              type="text"
              required
              placeholder="Nombre del módulo o sección"
              class="ui-input-pill"
            />

            <div class="space-y-1.5">
              <span class="block px-1 text-2xs font-medium text-ink-muted">
                Color identificador
              </span>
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
            </div>

            <div class="relative flex items-center">
              <User
                class="pointer-events-none absolute left-3.5 size-4 text-ink-secondary"
                :stroke-width="1.75"
              />
              <select
                v-model="leadId"
                class="ui-input-pill appearance-none pl-10 pr-8"
              >
                <option
                  v-for="member in store.activeSpaceMembers"
                  :key="member.id"
                  :value="member.id"
                  class="bg-surface text-ink"
                >
                  Líder: {{ member.name }}
                </option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute right-3.5 size-3.5 text-ink-muted"
                :stroke-width="1.75"
              />
            </div>

            <textarea
              v-model="description"
              rows="3"
              placeholder="Describe el objetivo de este módulo..."
              class="w-full resize-none rounded-textarea border border-border bg-transparent p-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />

            <button type="submit" class="ui-btn-primary h-11 w-full text-xs">
              Crear Módulo
            </button>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
