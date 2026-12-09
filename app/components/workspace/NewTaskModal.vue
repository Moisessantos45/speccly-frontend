<script setup lang="ts">
import {
  Calendar,
  ChevronDown,
  Clock,
  FolderKanban,
  MapPin,
  Users,
  X,
} from "lucide-vue-next";

const store = useWorkspaceStore();

const title = ref("");
const color = ref<TagColor>("emerald");
const moduleId = ref("");
const assigneeId = ref("");
const dueDate = ref("2026-12-08");
const startTime = ref("10:00");
const endTime = ref("11:30");
const priority = ref<TaskPriority>("medium");
const status = ref<TaskStatus>("todo");
const location = ref("");
const description = ref("");
const showColorPicker = ref(false);

watch(
  () => store.showNewTaskModal,
  (open) => {
    if (open) {
      title.value = "";
      color.value = "emerald";
      moduleId.value =
        store.newTaskPreset.moduleId || store.activeSpaceModules[0]?.id || "";
      assigneeId.value = store.activeSpaceMembers[0]?.id || store.currentUserId;
      dueDate.value = store.newTaskPreset.dueDate || "2026-12-08";
      startTime.value = store.newTaskPreset.startTime || "10:00";
      const startHour = Number(startTime.value.split(":")[0] || 10);
      endTime.value = `${String(Math.min(startHour + 1, 20)).padStart(2, "0")}:00`;
      priority.value = "medium";
      status.value = "todo";
      location.value = "";
      description.value = "";
      showColorPicker.value = false;
    }
  }
);

function handleSubmit() {
  if (!title.value.trim()) return;
  store.createTask({
    title: title.value,
    description: description.value,
    moduleId: moduleId.value,
    color: color.value,
    status: status.value,
    priority: priority.value,
    assigneeId: assigneeId.value,
    dueDate: dueDate.value,
    startTime: startTime.value,
    endTime: endTime.value,
    location: location.value,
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
        v-if="store.showNewTaskModal"
        class="fixed inset-0 z-50 flex items-end justify-center bg-black/25 p-4 backdrop-blur-[1px] sm:items-center md:justify-end md:p-8"
        @click.self="store.showNewTaskModal = false"
      >
        <div
          class="ui-modal-card w-full max-w-[360px] p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Nueva Tarea"
        >
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold text-ink">Nueva Tarea</h2>
              <p class="text-2xs text-ink-muted">
                Space: {{ store.activeSpace.name }}
              </p>
            </div>
            <button
              type="button"
              class="flex size-7 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
              @click="store.showNewTaskModal = false"
            >
              <X class="size-4" :stroke-width="1.75" />
            </button>
          </div>

          <form class="space-y-3" @submit.prevent="handleSubmit">
            <input
              v-model="title"
              type="text"
              required
              placeholder="Título de la tarea"
              class="ui-input-pill"
            />

            <div class="relative">
              <button
                type="button"
                class="ui-input-pill flex items-center justify-between"
                @click="showColorPicker = !showColorPicker"
              >
                <span class="flex items-center gap-2.5">
                  <span
                    class="size-2.5 rounded-full"
                    :class="TAG_STYLES[color].dot"
                  />
                  <span class="text-xs font-medium text-ink">
                    {{ TAG_STYLES[color].label }}
                  </span>
                </span>
                <ChevronDown class="size-3.5 text-ink-muted" :stroke-width="1.75" />
              </button>

              <div
                v-if="showColorPicker"
                class="absolute left-0 right-0 top-11 z-20 grid grid-cols-3 gap-1.5 rounded-2xl border border-border bg-surface p-2 shadow-ui-modal"
              >
                <button
                  v-for="c in TAG_COLORS"
                  :key="c"
                  type="button"
                  class="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-2xs font-medium transition-colors"
                  :class="
                    color === c
                      ? TAG_STYLES[c].card + ' border'
                      : 'text-ink-secondary hover:bg-surface-subtle'
                  "
                  @click="
                    color = c;
                    showColorPicker = false;
                  "
                >
                  <span class="size-2 rounded-full" :class="TAG_STYLES[c].dot" />
                  <span class="truncate">{{ TAG_STYLES[c].label }}</span>
                </button>
              </div>
            </div>

            <div class="relative flex items-center">
              <FolderKanban
                class="pointer-events-none absolute left-3.5 size-4 text-ink-secondary"
                :stroke-width="1.75"
              />
              <select
                v-model="moduleId"
                class="ui-input-pill appearance-none pl-10 pr-8"
              >
                <option
                  v-for="mod in store.activeSpaceModules"
                  :key="mod.id"
                  :value="mod.id"
                  class="bg-surface text-ink"
                >
                  Módulo: {{ mod.name }}
                </option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute right-3.5 size-3.5 text-ink-muted"
                :stroke-width="1.75"
              />
            </div>

            <div class="relative flex items-center">
              <Users
                class="pointer-events-none absolute left-3.5 size-4 text-ink-secondary"
                :stroke-width="1.75"
              />
              <select
                v-model="assigneeId"
                class="ui-input-pill appearance-none pl-10 pr-8"
              >
                <option
                  v-for="member in store.activeSpaceMembers"
                  :key="member.id"
                  :value="member.id"
                  class="bg-surface text-ink"
                >
                  Asignar a: {{ member.name }}
                </option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute right-3.5 size-3.5 text-ink-muted"
                :stroke-width="1.75"
              />
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="relative flex items-center">
                <Calendar
                  class="pointer-events-none absolute left-3.5 size-3.5 text-ink-secondary"
                  :stroke-width="1.75"
                />
                <input
                  v-model="dueDate"
                  type="date"
                  class="ui-input-pill pl-9 pr-3 tabular-nums"
                />
              </div>
              <div class="relative flex items-center">
                <Clock
                  class="pointer-events-none absolute left-3.5 size-3.5 text-ink-secondary"
                  :stroke-width="1.75"
                />
                <input
                  v-model="startTime"
                  type="time"
                  class="ui-input-pill pl-9 pr-3 tabular-nums"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="relative flex items-center">
                <select
                  v-model="status"
                  class="ui-input-pill appearance-none pr-7"
                >
                  <option
                    v-for="(meta, key) in TASK_STATUS_META"
                    :key="key"
                    :value="key"
                    class="bg-surface text-ink"
                  >
                    {{ meta.shortLabel }}
                  </option>
                </select>
                <ChevronDown
                  class="pointer-events-none absolute right-3 size-3.5 text-ink-muted"
                  :stroke-width="1.75"
                />
              </div>

              <div class="relative flex items-center">
                <select
                  v-model="priority"
                  class="ui-input-pill appearance-none pr-7"
                >
                  <option
                    v-for="(meta, key) in TASK_PRIORITY_META"
                    :key="key"
                    :value="key"
                    class="bg-surface text-ink"
                  >
                    Prioridad: {{ meta.label }}
                  </option>
                </select>
                <ChevronDown
                  class="pointer-events-none absolute right-3 size-3.5 text-ink-muted"
                  :stroke-width="1.75"
                />
              </div>
            </div>

            <div class="relative flex items-center">
              <MapPin
                class="pointer-events-none absolute left-3.5 size-4 text-ink-secondary"
                :stroke-width="1.75"
              />
              <input
                v-model="location"
                type="text"
                placeholder="Contexto / Enlace (opcional)"
                class="ui-input-pill pl-10"
              />
            </div>

            <textarea
              v-model="description"
              rows="3"
              placeholder="Agregar notas, criterios de aceptación o detalles..."
              class="w-full resize-y rounded-textarea border border-border bg-transparent p-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />

            <button type="submit" class="ui-btn-primary h-11 w-full text-xs">
              Crear Tarea
            </button>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
