<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowLeft, Calendar, Check, Save } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const COLOR_SWATCHES = [
  "#191919",
  "#4440f4",
  "#009c8f",
  "#0088da",
  "#00b050",
  "#c99100",
  "#f05400",
  "#e80c28",
  "#e60084",
  "#7300ed",
];

const route = useRoute();
const toast = useToast();
const authStore = useAuthStore();
const userStore = useUserStore();
const spaceStore = useSpaceStore();
const sectionStore = useSectionStore();
const taskStore = useTaskStore();
const { isManager, activeMembersList } = storeToRefs(spaceStore);
const { currentSection } = storeToRefs(sectionStore);
const { executionModes, loading } = storeToRefs(taskStore);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const moduleSlug = computed(() =>
  typeof route.params.module === "string" ? route.params.module : "",
);

const moduleName = computed(
  () => currentSection.value?.name || "Módulo",
);

const todayIso = computed(() => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
});

const modeOptions = computed<DropdownOption[]>(() =>
  executionModes.value.length
    ? executionModes.value.map((m) => ({
        id: m.id,
        label:
          m.id === 1
            ? "Individual (1 entrega por usuario)"
            : m.id === 2
              ? "Colaborativa (1 entrega en equipo)"
              : m.label,
      }))
    : [
        { id: 1, label: "Individual (1 entrega por usuario)" },
        { id: 2, label: "Colaborativa (1 entrega en equipo)" },
      ],
);

const availableAssignees = computed(() => {
  const list: Array<{ authId: number; name: string; email: string }> = [];
  const seen = new Set<number>();

  const selfId = Number(authStore.authData?.id || 0);
  if (selfId > 0) {
    const first = userStore.dataForm?.firstName?.trim() || "";
    const last = userStore.dataForm?.lastName?.trim() || "";
    const selfName =
      `${first} ${last}`.trim() || authStore.authData?.email || "Yo";
    seen.add(selfId);
    list.push({
      authId: selfId,
      name: `${selfName} (Tú)`,
      email: authStore.authData?.email || "",
    });
  }

  for (const m of activeMembersList.value) {
    if (m.authId > 0 && !seen.has(m.authId)) {
      seen.add(m.authId);
      list.push({
        authId: m.authId,
        name: m.name,
        email: m.email,
      });
    }
  }

  return list;
});

const toggleAssignee = (authId: number) => {
  const idx = taskStore.formData.assigneeIds.indexOf(authId);
  if (idx >= 0) {
    taskStore.formData.assigneeIds.splice(idx, 1);
  } else {
    taskStore.formData.assigneeIds.push(authId);
  }
};

const isSelfOnly = computed(() => {
  const selfId = Number(authStore.authData?.id || 0);
  return (
    taskStore.formData.assigneeIds.length === 1 &&
    taskStore.formData.assigneeIds[0] === selfId
  );
});

const initForm = async () => {
  taskStore.resetFormData();

  await Promise.allSettled([
    taskStore.getExecutionModes(),
    moduleSlug.value
      ? sectionStore.getSectionBySlug(moduleSlug.value)
      : Promise.resolve(),
    spaceSlug.value && isManager.value
      ? spaceStore.getActiveSpaceMembers(spaceSlug.value)
      : Promise.resolve(),
  ]);

  if (currentSection.value?.id) {
    taskStore.formData.sectionId = currentSection.value.id;
  }
};

const handleSubmit = async () => {
  if (!taskStore.formData.title.trim()) {
    toast.error("El título de la tarea es obligatorio.");
    return;
  }
  if (!taskStore.formData.assigneeIds.length) {
    toast.error("Debes seleccionar al menos un asignado.");
    return;
  }
  if (
    taskStore.formData.dueDate &&
    taskStore.formData.dueDate < todayIso.value
  ) {
    toast.error("La fecha límite no puede ser anterior a hoy.");
    return;
  }

  if (currentSection.value?.id) {
    taskStore.formData.sectionId = currentSection.value.id;
  }

  const result = await taskStore.create(spaceSlug.value);
  if (result.isSuccess) {
    toast.success(result.getValue || "Tarea creada correctamente.");
    navigateTo(`/spaces/${spaceSlug.value}/modules/${moduleSlug.value}`);
  } else {
    toast.error(result.getError?.msg || "No se pudo crear la tarea.");
  }
};

onMounted(initForm);
watch(
  [spaceSlug, isManager],
  ([slug, manager]) => {
    if (slug && manager) {
      spaceStore.getActiveSpaceMembers(slug);
    }
  },
);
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

      <div v-if="isManager" class="flex items-center gap-2">
        <NuxtLink
          :to="`/spaces/${spaceSlug}/modules/${moduleSlug}`"
          class="ui-btn-secondary h-9 px-4 text-xs"
        >
          Cancelar
        </NuxtLink>
        <button
          type="button"
          :disabled="loading"
          class="ui-btn-primary h-9 px-4 text-xs disabled:opacity-60"
          @click="handleSubmit"
        >
          <Save class="size-3.5" :stroke-width="1.75" />
          {{ loading ? "Guardando..." : "Crear tarea" }}
        </button>
      </div>
    </div>

    <div v-if="!isManager" class="px-6 py-16 text-center">
      <p class="text-sm font-semibold text-ink">
        Solo los encargados del Space pueden crear tareas
      </p>
      <NuxtLink
        :to="`/spaces/${spaceSlug}/modules/${moduleSlug}`"
        class="ui-btn-secondary mt-4 h-9 px-4 text-xs"
      >
        Volver al módulo
      </NuxtLink>
    </div>

    <form
      v-else
      class="grid grid-cols-1 gap-6 p-6 xl:grid-cols-12"
      @submit.prevent="handleSubmit"
    >
      <div class="space-y-4 xl:col-span-7">
        <MoleculesInputField
          id="new-task-title"
          v-model="taskStore.formData.title"
          label="Título de la tarea"
          required
          maxlength="200"
          type="text"
          placeholder="Ej. Diseñar API de pagos"
        />

        <div>
          <label
            for="new-task-description"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Descripción corta (instrucciones)
          </label>
          <textarea
            id="new-task-description"
            v-model="taskStore.formData.description"
            rows="5"
            placeholder="Describe brevemente qué debe entregar el equipo..."
            class="w-full resize-y rounded-textarea border border-border bg-surface p-3.5 text-xs leading-relaxed text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div class="space-y-2 rounded-2xl border border-border bg-canvas p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-ink">
              Asignados ({{ taskStore.formData.assigneeIds.length }})
            </span>
            <span class="text-2xs text-ink-muted">
              Selecciona al menos 1 miembro activo
            </span>
          </div>

          <div
            v-if="!availableAssignees.length"
            class="py-4 text-center text-xs text-ink-muted"
          >
            No hay miembros activos disponibles.
          </div>

          <div v-else class="flex flex-wrap gap-2 pt-1">
            <button
              v-for="member in availableAssignees"
              :key="member.authId"
              type="button"
              class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
              :class="
                taskStore.formData.assigneeIds.includes(member.authId)
                  ? 'border-ink bg-primary text-primary-fg'
                  : 'border-border bg-surface text-ink-secondary hover:text-ink'
              "
              @click="toggleAssignee(member.authId)"
            >
              <Check
                v-if="taskStore.formData.assigneeIds.includes(member.authId)"
                class="size-3.5"
                :stroke-width="2"
              />
              <span>{{ member.name }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="space-y-4 xl:col-span-5">
        <div class="space-y-4 rounded-2xl border border-border bg-canvas p-5">
          <h2 class="text-xs font-semibold text-ink">Configuración</h2>

          <div>
            <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
              Modo de ejecución
            </label>
            <AtomsDynamicDropdown
              v-model="taskStore.formData.executionModeId"
              :options="modeOptions"
            />
          </div>

          <div>
            <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
              Fecha límite
            </label>
            <div class="relative flex items-center">
              <Calendar
                class="pointer-events-none absolute left-3.5 size-3.5 text-ink-secondary"
                :stroke-width="1.75"
              />
              <input
                v-model="taskStore.formData.dueDate"
                type="date"
                :min="todayIso"
                class="ui-input-pill bg-surface pl-9 pr-3 tabular-nums"
              />
            </div>
          </div>

          <label
            class="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-border bg-surface p-3.5"
          >
            <input
              v-model="taskStore.formData.requiresReview"
              type="checkbox"
              :disabled="isSelfOnly"
              class="mt-0.5 size-4 cursor-pointer rounded border-border accent-primary"
            />
            <div class="min-w-0">
              <p class="text-xs font-semibold text-ink">
                Requiere revisión de encargado
              </p>
              <p class="mt-0.5 text-2xs text-ink-muted">
                {{
                  isSelfOnly
                    ? "Auto-asignada: el backend la marca automáticamente como tarea personal sin revisión."
                    : "El miembro envía a revisión y un encargado aprueba o pide cambios."
                }}
              </p>
            </div>
          </label>

          <div class="space-y-1.5">
            <span class="block px-1 text-2xs font-medium text-ink-muted">
              Color
            </span>
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="hex in COLOR_SWATCHES"
                :key="hex"
                type="button"
                class="flex size-7 items-center justify-center rounded-full border transition-transform hover:scale-105"
                :class="
                  taskStore.formData.color === hex
                    ? 'border-ink ring-2 ring-ink/20'
                    : 'border-border bg-surface'
                "
                @click="taskStore.formData.color = hex"
              >
                <span
                  class="size-3 rounded-full"
                  :style="{ backgroundColor: hex }"
                />
              </button>

              <label
                class="flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border bg-surface"
                title="Color personalizado"
              >
                <input
                  v-model="taskStore.formData.color"
                  type="color"
                  class="size-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  </section>
</template>
