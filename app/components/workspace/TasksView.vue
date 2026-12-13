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

      <div
        class="inline-flex items-center rounded-full border border-border bg-canvas p-1"
      >
        <button
          type="button"
          class="rounded-full px-4 py-1 text-xs font-medium transition-all"
          :class="
            viewStyle === 'list'
              ? 'border border-border bg-surface text-ink shadow-ui-xs'
              : 'border border-transparent text-ink-secondary hover:text-ink'
          "
          @click="viewStyle = 'list'"
        >
          Lista
        </button>
        <button
          type="button"
          class="rounded-full px-4 py-1 text-xs font-medium transition-all"
          :class="
            viewStyle === 'board'
              ? 'border border-border bg-surface text-ink shadow-ui-xs'
              : 'border border-transparent text-ink-secondary hover:text-ink'
          "
          @click="viewStyle = 'board'"
        >
          Tablero
        </button>
      </div>

      <button
        v-if="isModuleLocked"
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
      <div
        class="inline-flex items-center rounded-full border border-border bg-canvas p-1"
      >
        <button
          v-for="sc in [
            { id: 'all', label: `Todas (${baseTasks.length})` },
            { id: 'mine', label: `Mías (${myTasksCount})` },
            { id: 'review', label: `Por revisar (${reviewTasksCount})` },
          ] as const"
          :key="sc.id"
          type="button"
          class="rounded-full px-3.5 py-1 text-2xs font-medium tabular-nums transition-all"
          :class="
            scopeFilter === sc.id
              ? 'border border-border bg-surface text-ink shadow-ui-xs'
              : 'border border-transparent text-ink-secondary hover:text-ink'
          "
          @click="selectScope(sc.id)"
        >
          {{ sc.label }}
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="relative">
          <select
            v-model="memberFilter"
            class="ui-input-pill h-8 w-auto appearance-none bg-surface pl-3.5 pr-8 text-2xs font-medium"
            @change="onMemberFilterChange"
          >
            <option value="all" class="bg-surface text-ink">
              Todos los usuarios
            </option>
            <option
              v-for="member in store.activeSpaceMembers"
              :key="member.id"
              :value="member.id"
              class="bg-surface text-ink"
            >
              {{ member.name }}
            </option>
          </select>
          <ChevronDown
            class="pointer-events-none absolute right-2.5 top-2 size-3.5 text-ink-muted"
            :stroke-width="1.75"
          />
        </div>

        <div class="relative">
          <select
            v-model="statusFilter"
            class="ui-input-pill h-8 w-auto appearance-none bg-surface pl-3.5 pr-8 text-2xs font-medium"
          >
            <option value="all" class="bg-surface text-ink">
              Todos los estados
            </option>
            <option
              v-for="(meta, key) in TASK_STATUS_META"
              :key="key"
              :value="key"
              class="bg-surface text-ink"
            >
              {{ meta.label }}
            </option>
          </select>
          <ChevronDown
            class="pointer-events-none absolute right-2.5 top-2 size-3.5 text-ink-muted"
            :stroke-width="1.75"
          />
        </div>

        <div v-if="!isModuleLocked" class="relative">
          <select
            v-model="moduleFilter"
            class="ui-input-pill h-8 w-auto appearance-none bg-surface pl-3.5 pr-8 text-2xs font-medium"
          >
            <option value="all" class="bg-surface text-ink">
              Todos los módulos
            </option>
            <option
              v-for="mod in store.activeSpaceModules"
              :key="mod.id"
              :value="mod.id"
              class="bg-surface text-ink"
            >
              {{ mod.name }}
            </option>
          </select>
          <ChevronDown
            class="pointer-events-none absolute right-2.5 top-2 size-3.5 text-ink-muted"
            :stroke-width="1.75"
          />
        </div>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="ui-btn-secondary h-8 px-3 text-2xs"
          @click="resetFilters"
        >
          <RotateCcw class="size-3" :stroke-width="1.75" />
          Limpiar
        </button>
      </div>
    </div>

    <div v-if="viewStyle === 'list'">
      <div
        v-if="!filteredTasks.length"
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
          Ver todas
        </button>
        <button
          v-else-if="isModuleLocked"
          type="button"
          class="ui-btn-primary mt-2 h-8 px-4 text-xs"
          @click="openCreateTask"
        >
          <Plus class="size-3.5" :stroke-width="2" />
          Crear primera tarea
        </button>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-185 border-collapse text-left">
          <thead>
            <tr
              class="border-b border-border-subtle text-2xs font-semibold text-ink-muted"
            >
              <th class="px-6 py-3">Tarea</th>
              <th class="px-4 py-3">Asignado</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-4 py-3">Fecha</th>
              <th class="px-6 py-3 text-right">Revisión</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-border-subtle">
            <tr
              v-for="task in filteredTasks"
              :key="task.id"
              class="transition-colors hover:bg-canvas/70"
            >
              <td class="px-6 py-3.5">
                <div class="flex items-start gap-2.5">
                  <span
                    class="mt-1.5 size-2 shrink-0 rounded-full"
                    :class="TAG_STYLES[task.color].dot"
                  />
                  <div class="min-w-0">
                    <button
                      type="button"
                      class="text-left text-xs font-semibold text-ink hover:underline"
                      @click="openTaskPage(task)"
                    >
                      {{ task.title }}
                    </button>
                    <p
                      v-if="!isModuleLocked && store.getModuleById(task.moduleId)"
                      class="mt-0.5 text-2xs text-ink-muted"
                    >
                      {{ store.getModuleById(task.moduleId)!.name }}
                    </p>
                  </div>
                </div>
              </td>

              <td class="px-4 py-3.5">
                <div class="flex items-center gap-2">
                  <WorkspaceMemberAvatar
                    v-if="store.getMemberById(task.assigneeId)"
                    :initials="store.getMemberById(task.assigneeId)!.initials"
                    :color="store.getMemberById(task.assigneeId)!.avatarColor"
                    size="xs"
                  />
                  <select
                    :value="task.assigneeId"
                    class="max-w-35 cursor-pointer truncate rounded-full border border-transparent bg-transparent py-1 pr-2 text-xs font-medium text-ink-secondary hover:border-border hover:bg-surface hover:px-2 hover:text-ink focus:outline-none"
                    title="Reasignar colaborador"
                    @change="
                      store.updateTaskAssignee(
                        task.id,
                        ($event.target as HTMLSelectElement).value,
                      )
                    "
                  >
                    <option
                      v-for="m in store.activeSpaceMembers"
                      :key="m.id"
                      :value="m.id"
                      class="bg-surface text-ink"
                    >
                      {{ m.name }}
                    </option>
                  </select>
                </div>
              </td>

              <td class="px-4 py-3.5">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink"
                >
                  <span
                    class="size-1.5 rounded-full"
                    :class="TAG_STYLES[TASK_STATUS_META[task.status].color].dot"
                  />
                  {{ TASK_STATUS_META[task.status].label }}
                </span>
              </td>

              <td class="px-4 py-3.5 text-2xs tabular-nums text-ink-secondary">
                {{ task.dueDate }} · {{ task.startTime }}
              </td>

              <td class="px-6 py-3.5 text-right">
                <button
                  type="button"
                  class="ui-btn-secondary h-7 gap-1.5 px-3 text-2xs font-semibold"
                  @click="openTaskPage(task)"
                >
                  <span>Abrir</span>
                  <span
                    v-if="task.feedbacks.length"
                    class="tabular-nums text-ink-muted"
                  >
                    ({{ task.feedbacks.length }})
                  </span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="overflow-x-auto p-6">
      <div class="grid min-w-250 grid-cols-5 gap-4">
        <div
          v-for="colStatus in boardStatuses"
          :key="colStatus"
          class="flex flex-col rounded-2xl border border-border bg-canvas p-3"
        >
          <div class="mb-3 flex items-center justify-between px-1">
            <span class="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <span
                class="size-2 rounded-full"
                :class="TAG_STYLES[TASK_STATUS_META[colStatus].color].dot"
              />
              {{ TASK_STATUS_META[colStatus].shortLabel }}
            </span>
            <span class="text-2xs tabular-nums text-ink-muted">
              {{ tasksForColumn(colStatus).length }}
            </span>
          </div>

          <div class="space-y-2.5">
            <button
              v-for="task in tasksForColumn(colStatus)"
              :key="task.id"
              type="button"
              class="flex w-full flex-col gap-2 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:bg-surface-subtle/60"
              @click="openTaskPage(task)"
            >
              <div class="flex items-start gap-2">
                <span
                  class="mt-1 size-2 shrink-0 rounded-full"
                  :class="TAG_STYLES[task.color].dot"
                />
                <span class="text-xs font-semibold leading-snug text-ink">
                  {{ task.title }}
                </span>
              </div>

              <div class="flex items-center justify-between gap-2 pt-1">
                <span class="text-2xs tabular-nums text-ink-muted">
                  {{ task.dueDate.slice(5) }}
                </span>

                <WorkspaceMemberAvatar
                  v-if="store.getMemberById(task.assigneeId)"
                  :initials="store.getMemberById(task.assigneeId)!.initials"
                  :color="store.getMemberById(task.assigneeId)!.avatarColor"
                  size="xs"
                />
              </div>
            </button>

            <div
              v-if="!tasksForColumn(colStatus).length"
              class="rounded-xl border border-dashed border-border py-6 text-center text-2xs text-ink-muted"
            >
              Sin tareas
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ChevronDown, Plus, RotateCcw } from "lucide-vue-next";

const props = withDefaults(
  defineProps<{
    moduleId?: string;
    title?: string;
    embedded?: boolean;
  }>(),
  {
    moduleId: undefined,
    title: "Tareas",
    embedded: false,
  },
);

const route = useRoute();
const store = useWorkspaceStore();

type ScopeFilter = "all" | "mine" | "review";
type ViewStyle = "list" | "board";

const viewStyle = ref<ViewStyle>("list");
const scopeFilter = ref<ScopeFilter>("all");
const memberFilter = ref<string>("all");
const statusFilter = ref<TaskStatus | "all">("all");
const moduleFilter = ref<string>(props.moduleId || "all");

const boardStatuses: TaskStatus[] = [
  "todo",
  "in_progress",
  "in_review",
  "changes_requested",
  "approved",
];

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const isModuleLocked = computed(() => Boolean(props.moduleId));

const activeModuleId = computed(() =>
  props.moduleId ? props.moduleId : moduleFilter.value,
);

const baseTasks = computed(() => {
  if (!props.moduleId) return store.activeSpaceTasks;
  return store.activeSpaceTasks.filter((t) => t.moduleId === props.moduleId);
});

const myTasksCount = computed(
  () => baseTasks.value.filter((t) => t.assigneeId === store.currentUserId).length,
);

const reviewTasksCount = computed(
  () =>
    baseTasks.value.filter(
      (t) => t.status === "in_review" || t.status === "changes_requested",
    ).length,
);

function syncFromQuery() {
  if (!props.moduleId && typeof route.query.module === "string") {
    moduleFilter.value = route.query.module;
  }
  if (typeof route.query.member === "string") {
    memberFilter.value = route.query.member;
    scopeFilter.value = "all";
  }
  if (
    route.query.scope === "all" ||
    route.query.scope === "mine" ||
    route.query.scope === "review"
  ) {
    scopeFilter.value = route.query.scope;
  }
}

onMounted(syncFromQuery);
watch(() => route.query, syncFromQuery);

watch(
  () => props.moduleId,
  (val) => {
    moduleFilter.value = val || "all";
  },
);

watch(
  () => store.activeSpaceId,
  () => {
    if (!props.moduleId) moduleFilter.value = "all";
    memberFilter.value = "all";
  },
);

const hasActiveFilters = computed(
  () =>
    scopeFilter.value !== "all" ||
    memberFilter.value !== "all" ||
    statusFilter.value !== "all" ||
    (!isModuleLocked.value && moduleFilter.value !== "all") ||
    store.globalSearch.trim().length > 0,
);

function resetFilters() {
  scopeFilter.value = "all";
  memberFilter.value = "all";
  statusFilter.value = "all";
  if (!isModuleLocked.value) moduleFilter.value = "all";
  store.globalSearch = "";
}

const filteredTasks = computed(() => {
  const q = store.globalSearch.trim().toLowerCase();

  return baseTasks.value.filter((task) => {
    if (scopeFilter.value === "mine" && task.assigneeId !== store.currentUserId) {
      return false;
    }
    if (
      scopeFilter.value === "review" &&
      task.status !== "in_review" &&
      task.status !== "changes_requested"
    ) {
      return false;
    }
    if (memberFilter.value !== "all" && task.assigneeId !== memberFilter.value) {
      return false;
    }
    if (statusFilter.value !== "all" && task.status !== statusFilter.value) {
      return false;
    }
    if (activeModuleId.value !== "all" && task.moduleId !== activeModuleId.value) {
      return false;
    }
    if (q) {
      const modName = store.getModuleById(task.moduleId)?.name.toLowerCase() ?? "";
      const memberName = store.getMemberById(task.assigneeId)?.name.toLowerCase() ?? "";
      return (
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        modName.includes(q) ||
        memberName.includes(q)
      );
    }
    return true;
  });
});

function selectScope(sc: ScopeFilter) {
  scopeFilter.value = sc;
  if (sc === "mine") memberFilter.value = "all";
}

function onMemberFilterChange() {
  if (memberFilter.value !== "all" && scopeFilter.value === "mine") {
    scopeFilter.value = "all";
  }
}

function tasksForColumn(status: TaskStatus) {
  return filteredTasks.value.filter((t) => t.status === status);
}

function openCreateTask() {
  if (!props.moduleId) return;
  navigateTo(`/spaces/${spaceSlug.value}/modules/${props.moduleId}/tasks/new`);
}

function openTaskPage(task: WorkspaceTask) {
  const targetModule = props.moduleId || task.moduleId || "default";
  navigateTo(`/spaces/${spaceSlug.value}/modules/${targetModule}/tasks/${task.id}`);
}
</script>
