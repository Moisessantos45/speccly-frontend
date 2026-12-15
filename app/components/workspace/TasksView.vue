<script setup lang="ts">
import { Plus, RotateCcw } from "lucide-vue-next";

const props = withDefaults(
  defineProps<{
    spaceSlug: string;
    sectionSlug?: string;
    title?: string;
    embedded?: boolean;
  }>(),
  {
    sectionSlug: undefined,
    title: "Tareas",
    embedded: false,
  },
);

const route = useRoute();
const taskStore = useTaskStore();
const spaceStore = useSpaceStore();
const sectionStore = useSectionStore();
const { tasksList, submissionStatuses, executionModes, loading } =
  storeToRefs(taskStore);
const { membersList, isManager } = storeToRefs(spaceStore);
const { sectionsList } = storeToRefs(sectionStore);

const isSectionView = computed(() => Boolean(props.sectionSlug));

const statusOptions = computed<DropdownOption[]>(() =>
  submissionStatuses.value.map((opt) =>
    opt.id === 0
      ? { id: 0, label: "Todos los estados" }
      : {
          id: opt.id,
          label: SUBMISSION_STATUS_LABELS[opt.id] || opt.label,
          dotClass: SUBMISSION_STATUS_DOT[opt.id] || "bg-ink-muted",
        },
  ),
);

const memberOptions = computed<DropdownOption[]>(() => [
  { id: 0, label: "Todos los asignados" },
  ...membersList.value
    .filter((m) => m.authId > 0)
    .map((m) => ({
      id: m.authId,
      label: m.name,
    })),
]);

const sectionOptions = computed<DropdownOption[]>(() => [
  { id: 0, label: "Todos los módulos" },
  ...sectionsList.value.map((s) => ({
    id: s.id,
    label: s.name,
  })),
]);

const hasActiveFilters = computed(
  () =>
    Boolean(taskStore.paginated.statusId) ||
    Boolean(taskStore.paginated.assigneeId) ||
    (!isSectionView.value && Boolean(taskStore.paginated.sectionId)),
);

const getStatusLabel = (statusId: number) => {
  return (
    SUBMISSION_STATUS_LABELS[statusId] ||
    submissionStatuses.value.find((s) => s.id === statusId)?.label ||
    "Pendiente"
  );
};

const getModeLabel = (modeId: number) => {
  if (modeId === 1) return "Individual";
  if (modeId === 2) return "Colaborativa";
  return executionModes.value.find((m) => m.id === modeId)?.label || "Individual";
};

const fetchTasks = async () => {
  if (props.sectionSlug) {
    await taskStore.getTasksBySection(props.sectionSlug);
    return;
  }
  if (props.spaceSlug && isManager.value) {
    await taskStore.getTasksBySpace(props.spaceSlug);
  }
};

const changePage = (
  newPage: number,
  filters?: {
    statusId?: number;
    assigneeId?: number;
    sectionId?: number;
  },
) => {
  if (loading.value) return;

  if (filters?.statusId !== undefined) {
    taskStore.paginated.statusId =
      filters.statusId === 0 ? undefined : filters.statusId;
  }

  if (filters?.assigneeId !== undefined) {
    taskStore.paginated.assigneeId =
      filters.assigneeId === 0 ? undefined : filters.assigneeId;
  }

  if (filters?.sectionId !== undefined) {
    taskStore.paginated.sectionId =
      filters.sectionId === 0 ? undefined : filters.sectionId;
  }

  if (
    !filters &&
    (newPage < 1 || newPage > taskStore.paginated.totalPages)
  ) {
    return;
  }

  taskStore.paginated.page = newPage;
  fetchTasks();
};

const resetFilters = () => {
  taskStore.paginated.statusId = undefined;
  taskStore.paginated.assigneeId = undefined;
  taskStore.paginated.sectionId = undefined;
  taskStore.paginated.page = 1;
  fetchTasks();
};

const resolveSectionSlugForTask = (item: TaskListItem) => {
  if (props.sectionSlug) return props.sectionSlug;
  const found = sectionsList.value.find((s) => s.id === item.sectionId);
  return found?.slug || String(item.sectionId || "general");
};

const openTaskDetail = (item: TaskListItem) => {
  const targetSection = resolveSectionSlugForTask(item);
  navigateTo({
    path: `/spaces/${props.spaceSlug}/modules/${targetSection}/tasks/${item.id}`,
    query: item.submissionId ? { submission: String(item.submissionId) } : {},
  });
};

const openCreateTask = () => {
  if (!props.sectionSlug) return;
  navigateTo(`/spaces/${props.spaceSlug}/modules/${props.sectionSlug}/tasks/new`);
};

const initData = async () => {
  taskStore.resetPagination();

  if (typeof route.query.status === "string") {
    const parsed = parseInt(route.query.status, 10);
    if (parsed > 0) taskStore.paginated.statusId = parsed;
  }
  if (typeof route.query.assignee === "string" && isManager.value) {
    const parsed = parseInt(route.query.assignee, 10);
    if (parsed > 0) taskStore.paginated.assigneeId = parsed;
  }
  if (typeof route.query.section === "string" && !isSectionView.value) {
    const parsed = parseInt(route.query.section, 10);
    if (parsed > 0) taskStore.paginated.sectionId = parsed;
  }

  const jobs: Promise<unknown>[] = [
    taskStore.getSubmissionStatuses(),
    taskStore.getExecutionModes(),
  ];

  if (isManager.value && props.spaceSlug) {
    jobs.push(spaceStore.getSpaceMembers(props.spaceSlug));
    if (!isSectionView.value) {
      jobs.push(sectionStore.getSectionsBySpace(props.spaceSlug));
    }
  }

  await Promise.allSettled(jobs);
  await fetchTasks();
};

onMounted(initData);
watch(
  () => [props.spaceSlug, props.sectionSlug, isManager.value],
  () => {
    initData();
  },
);
</script>

<template>
  <section :class="embedded ? '' : 'ui-workspace-card'">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <h1
        v-if="!embedded"
        class="text-base font-semibold tracking-tight text-ink"
      >
        {{ title }}
      </h1>
      <h2 v-else class="text-sm font-semibold text-ink">
        {{ title }}
      </h2>

      <button
        v-if="isSectionView && isManager"
        type="button"
        class="ui-btn-primary h-8 px-4 text-xs"
        @click="openCreateTask"
      >
        <Plus class="size-3.5" :stroke-width="2" />
        Nueva tarea
      </button>
    </div>

    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-canvas/50 px-6 py-3"
    >
      <div class="flex flex-wrap items-center gap-2">
        <div v-if="statusOptions.length" class="w-48">
          <AtomsDynamicDropdown
            :model-value="taskStore.paginated.statusId ?? 0"
            :options="statusOptions"
            default-label="Todos los estados"
            :disabled="loading"
            @change="changePage(1, { statusId: Number($event) })"
          />
        </div>

        <div v-if="isManager && memberOptions.length > 1" class="w-48">
          <AtomsDynamicDropdown
            :model-value="taskStore.paginated.assigneeId ?? 0"
            :options="memberOptions"
            default-label="Todos los asignados"
            :disabled="loading"
            @change="changePage(1, { assigneeId: Number($event) })"
          />
        </div>

        <div
          v-if="!isSectionView && isManager && sectionOptions.length > 1"
          class="w-48"
        >
          <AtomsDynamicDropdown
            :model-value="taskStore.paginated.sectionId ?? 0"
            :options="sectionOptions"
            default-label="Todos los módulos"
            :disabled="loading"
            @change="changePage(1, { sectionId: Number($event) })"
          />
        </div>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="ui-btn-secondary h-9 px-3 text-2xs"
          @click="resetFilters"
        >
          <RotateCcw class="size-3" :stroke-width="1.75" />
          Limpiar
        </button>
      </div>

      <span class="text-2xs tabular-nums text-ink-muted">
        {{ taskStore.paginated.total }} entregas
      </span>
    </div>

    <div
      v-if="loading && !tasksList.length"
      class="space-y-3 p-6"
    >
      <div
        v-for="n in 4"
        :key="n"
        class="h-14 animate-pulse rounded-xl border border-border bg-canvas"
      />
    </div>

    <div
      v-else-if="!tasksList.length"
      class="flex flex-col items-center justify-center gap-2 py-16 text-center"
    >
      <p class="text-sm font-semibold text-ink">
        No hay tareas en esta vista
      </p>
      <button
        v-if="hasActiveFilters"
        type="button"
        class="ui-btn-secondary mt-2 h-8 px-4 text-xs"
        @click="resetFilters"
      >
        Limpiar filtros
      </button>
      <button
        v-else-if="isSectionView && isManager"
        type="button"
        class="ui-btn-primary mt-2 h-8 px-4 text-xs"
        @click="openCreateTask"
      >
        <Plus class="size-3.5" :stroke-width="2" />
        Crear primera tarea
      </button>
    </div>

    <div v-else class="pb-5">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[740px] border-collapse text-left">
          <thead>
            <tr
              class="border-b border-border-subtle text-2xs font-semibold text-ink-muted"
            >
              <th class="px-6 py-3">Tarea</th>
              <th class="px-4 py-3">Modo</th>
              <th class="px-4 py-3">Asignado</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-4 py-3">Fecha límite</th>
              <th class="px-6 py-3 text-right">Detalle</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-border-subtle">
            <tr
              v-for="item in tasksList"
              :key="`${item.id}-${item.submissionId}`"
              class="cursor-pointer transition-colors hover:bg-canvas/70"
              @click="openTaskDetail(item)"
            >
              <td class="px-6 py-3.5">
                <div class="min-w-0">
                  <p class="text-xs font-semibold text-ink">
                    {{ item.title }}
                  </p>
                  <p
                    v-if="item.description"
                    class="mt-0.5 line-clamp-1 text-2xs text-ink-muted"
                  >
                    {{ item.description }}
                  </p>
                </div>
              </td>

              <td class="px-4 py-3.5">
                <span
                  class="inline-flex rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary"
                >
                  {{ getModeLabel(item.executionModeId) }}
                </span>
              </td>

              <td class="px-4 py-3.5 text-xs font-medium text-ink">
                {{
                  item.assigneeName ||
                  (item.executionModeId === 2 ? "Equipo colaborativo" : "—")
                }}
              </td>

              <td class="px-4 py-3.5">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink"
                >
                  <span
                    class="size-1.5 rounded-full"
                    :class="SUBMISSION_STATUS_DOT[item.statusId] || 'bg-ink-muted'"
                  />
                  {{ getStatusLabel(item.statusId) }}
                </span>
              </td>

              <td class="px-4 py-3.5 text-2xs tabular-nums text-ink-secondary">
                {{ item.dueDate || "Sin fecha" }}
              </td>

              <td class="px-6 py-3.5 text-right" @click.stop>
                <button
                  type="button"
                  class="ui-btn-secondary h-7 px-3 text-2xs font-semibold"
                  @click="openTaskDetail(item)"
                >
                  Abrir
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <MoleculesPageNavigator
        :total="taskStore.paginated.total"
        :page="taskStore.paginated.page"
        :total-pages="taskStore.paginated.totalPages"
        :change-page="(newPage: number) => changePage(newPage)"
      />
    </div>
  </section>
</template>
