<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowLeft, Calendar, Clock, Save } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const toast = useToast();
const workspaceStore = useWorkspaceStore();
const sectionStore = useSectionStore();
const { currentSection } = storeToRefs(sectionStore);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const moduleSlug = computed(() =>
  typeof route.params.module === "string" ? route.params.module : "",
);

const moduleName = computed(
  () =>
    currentSection.value?.name ||
    workspaceStore.getModuleById(moduleSlug.value)?.name ||
    "Módulo",
);

const title = ref("");
const content = ref(
  "## Descripción\n\nDescribe el objetivo y alcance de esta tarea.\n\n## Criterios de aceptación\n- [ ] Primer criterio\n- [ ] Segundo criterio\n",
);
const color = ref<TagColor>("emerald");
const status = ref<TaskStatus>("todo");
const priority = ref<TaskPriority>("medium");
const assigneeId = ref(
  workspaceStore.activeSpaceMembers[0]?.id || workspaceStore.currentUserId,
);
const dueDate = ref("2026-12-13");
const startTime = ref("10:00");
const endTime = ref("11:30");

const statusOptions = computed<DropdownOption[]>(() =>
  (Object.keys(TASK_STATUS_META) as TaskStatus[]).map((key) => ({
    id: key,
    label: TASK_STATUS_META[key].label,
    dotClass: TAG_STYLES[TASK_STATUS_META[key].color].dot,
  })),
);

const priorityOptions = computed<DropdownOption[]>(() =>
  (Object.keys(TASK_PRIORITY_META) as TaskPriority[]).map((key) => ({
    id: key,
    label: TASK_PRIORITY_META[key].label,
    dotClass: TAG_STYLES[TASK_PRIORITY_META[key].color].dot,
  })),
);

const memberOptions = computed<DropdownOption[]>(() =>
  workspaceStore.activeSpaceMembers.map((m) => ({
    id: m.id,
    label: m.name,
  })),
);

onMounted(() => {
  if (moduleSlug.value && currentSection.value?.slug !== moduleSlug.value) {
    sectionStore.getSectionBySlug(moduleSlug.value);
  }
});

const handleSubmit = () => {
  if (!title.value.trim()) {
    toast.error("El título de la tarea es obligatorio.");
    return;
  }

  const created = workspaceStore.createTask({
    title: title.value,
    description: content.value,
    moduleId: moduleSlug.value,
    color: color.value,
    status: status.value,
    priority: priority.value,
    assigneeId: assigneeId.value,
    dueDate: dueDate.value,
    startTime: startTime.value,
    endTime: endTime.value,
  });

  toast.success("Tarea creada correctamente.");
  navigateTo(
    `/spaces/${spaceSlug.value}/modules/${moduleSlug.value}/tasks/${created.id}`,
  );
};
</script>

<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-canvas/40 px-6 py-4"
    >
      <div class="flex min-w-0 items-center gap-3">
        <NuxtLink
          :to="`/spaces/${spaceSlug}/modules/${moduleSlug}`"
          class="ui-btn-secondary size-8 shrink-0 p-0 text-ink-secondary hover:text-ink"
          title="Volver al módulo"
        >
          <ArrowLeft class="size-4" :stroke-width="1.75" />
        </NuxtLink>

        <div class="min-w-0">
          <p class="text-2xs font-medium text-ink-muted">
            Módulo · {{ moduleName }}
          </p>
          <h1 class="truncate text-base font-semibold tracking-tight text-ink">
            Nueva tarea
          </h1>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <NuxtLink
          :to="`/spaces/${spaceSlug}/modules/${moduleSlug}`"
          class="ui-btn-secondary h-9 px-4 text-xs"
        >
          Cancelar
        </NuxtLink>
        <button
          type="button"
          class="ui-btn-primary h-9 px-4 text-xs"
          @click="handleSubmit"
        >
          <Save class="size-3.5" :stroke-width="1.75" />
          Guardar tarea
        </button>
      </div>
    </div>

    <form
      class="grid grid-cols-1 gap-6 p-6 xl:grid-cols-12"
      @submit.prevent="handleSubmit"
    >
      <div class="space-y-4 xl:col-span-8">
        <div>
          <label
            for="task-title"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Título
          </label>
          <input
            id="task-title"
            v-model="title"
            type="text"
            required
            placeholder="Ej. Implementar endpoint de autenticación..."
            class="ui-input-pill h-11 bg-surface text-sm font-medium"
          />
        </div>

        <div>
          <label class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary">
            Contenido (Markdown)
          </label>
          <WorkspaceMarkdownEditor v-model="content" min-height="380px" />
        </div>
      </div>

      <div class="space-y-4 xl:col-span-4">
        <div class="space-y-4 rounded-2xl border border-border bg-canvas p-5">
          <h2 class="text-xs font-semibold text-ink">Propiedades</h2>

          <div>
            <span class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
              Módulo
            </span>
            <div
              class="flex h-10 items-center rounded-full border border-border bg-surface px-4 text-xs font-medium text-ink"
            >
              <span class="truncate">{{ moduleName }}</span>
            </div>
          </div>

          <div>
            <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
              Asignar a
            </label>
            <AtomsDynamicDropdown
              v-model="assigneeId"
              :options="memberOptions"
              default-label="Seleccionar colaborador..."
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
                Estado
              </label>
              <AtomsDynamicDropdown
                v-model="status"
                :options="statusOptions"
              />
            </div>

            <div>
              <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
                Prioridad
              </label>
              <AtomsDynamicDropdown
                v-model="priority"
                :options="priorityOptions"
              />
            </div>
          </div>

          <div class="space-y-3">
            <div>
              <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
                Fecha de entrega
              </label>
              <div class="relative flex items-center">
                <Calendar
                  class="pointer-events-none absolute left-3.5 size-3.5 text-ink-secondary"
                  :stroke-width="1.75"
                />
                <input
                  v-model="dueDate"
                  type="date"
                  class="ui-input-pill bg-surface pl-9 pr-3 tabular-nums"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
                  Inicio
                </label>
                <div class="relative flex items-center">
                  <Clock
                    class="pointer-events-none absolute left-3.5 size-3.5 text-ink-secondary"
                    :stroke-width="1.75"
                  />
                  <input
                    v-model="startTime"
                    type="time"
                    class="ui-input-pill bg-surface pl-9 pr-3 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
                  Fin
                </label>
                <div class="relative flex items-center">
                  <Clock
                    class="pointer-events-none absolute left-3.5 size-3.5 text-ink-secondary"
                    :stroke-width="1.75"
                  />
                  <input
                    v-model="endTime"
                    type="time"
                    class="ui-input-pill bg-surface pl-9 pr-3 tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="space-y-1.5">
            <span class="block px-1 text-2xs font-medium text-ink-muted">
              Etiqueta de color
            </span>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="c in TAG_COLORS"
                :key="c"
                type="button"
                class="flex size-7 items-center justify-center rounded-full border transition-transform hover:scale-105"
                :class="
                  color === c
                    ? TAG_STYLES[c].card + ' ring-2 ring-ink/20'
                    : 'border-border bg-surface'
                "
                :title="TAG_STYLES[c].label"
                @click="color = c"
              >
                <span class="size-2.5 rounded-full" :class="TAG_STYLES[c].dot" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  </section>
</template>
