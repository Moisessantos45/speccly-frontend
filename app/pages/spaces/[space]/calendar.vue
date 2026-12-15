<script setup lang="ts">
import { CalendarDays, ChevronLeft, ChevronRight, Users } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const workspaceStore = useWorkspaceStore();
const spaceStore = useSpaceStore();
const sectionStore = useSectionStore();
const taskStore = useTaskStore();

const { isManager, membersList } = storeToRefs(spaceStore);
const { sectionsList } = storeToRefs(sectionStore);
const { calendarItems, submissionStatuses, loading } = storeToRefs(taskStore);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const getLocalToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const toIso = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const getMondayIndex = (d: Date): number => (d.getDay() + 6) % 7;

const TODAY_ISO = toIso(getLocalToday());
const viewMode = ref<CalendarViewMode>("month");
const focusDate = ref<Date>(getLocalToday());

const selectedSectionId = ref(0);
const selectedStatusId = ref(0);
const selectedAssigneeId = ref(0);

const MONTHS_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const WEEKDAYS_SHORT = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const VIEW_TABS: ReadonlyArray<{ id: CalendarViewMode; label: string }> = [
  { id: "day", label: "Día" },
  { id: "week", label: "Semana" },
  { id: "month", label: "Mes" },
];

const focusIso = computed(() => toIso(focusDate.value));

const headerTitle = computed(() => {
  const y = focusDate.value.getFullYear();
  const m = MONTHS_ES[focusDate.value.getMonth()];
  if (viewMode.value === "day") {
    return `${focusDate.value.getDate()} de ${m} ${y}`;
  }
  return `${m} ${y}`;
});

const sectionFilterOptions = computed<BaseDropdownOption[]>(() => [
  { id: 0, label: "Todos los módulos" },
  ...sectionsList.value.map((sec) => ({ id: sec.id, label: sec.name })),
]);

const statusFilterOptions = computed<BaseDropdownOption[]>(() =>
  submissionStatuses.value.map((opt) =>
    opt.id === 0
      ? { id: 0, label: "Todos los estados" }
      : { id: opt.id, label: SUBMISSION_STATUS_LABELS[opt.id] || opt.label },
  ),
);

const assigneeFilterOptions = computed<BaseDropdownOption[]>(() => [
  { id: 0, label: "Todos los asignados" },
  ...membersList.value
    .filter((m) => m.authId > 0)
    .map((m) => ({ id: m.authId, label: m.name })),
]);

const activeRange = computed(() => {
  if (viewMode.value === "month") {
    const year = focusDate.value.getFullYear();
    const month = focusDate.value.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = getMondayIndex(firstDay);
    const totalCells = Math.min(
      42,
      Math.ceil((startOffset + daysInMonth) / 7) * 7,
    );
    const start = new Date(year, month, 1 - startOffset);
    const end = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + totalCells - 1,
    );
    return {
      startDate: toIso(start),
      endDate: toIso(end),
      totalCells,
      startObj: start,
    };
  }

  const offset = getMondayIndex(focusDate.value);
  const monday = new Date(
    focusDate.value.getFullYear(),
    focusDate.value.getMonth(),
    focusDate.value.getDate() - offset,
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
  );
  return {
    startDate: toIso(monday),
    endDate: toIso(sunday),
    totalCells: 7,
    startObj: monday,
  };
});

const tasksByDate = computed(() => {
  const map = new Map<string, CalendarTaskItem[]>();
  for (const item of calendarItems.value) {
    const key = item.dueDate.slice(0, 10);
    if (!key) continue;
    const arr = map.get(key) ?? [];
    arr.push(item);
    map.set(key, arr);
  }
  return map;
});

const monthCells = computed(() => {
  const month = focusDate.value.getMonth();
  const { startObj, totalCells } = activeRange.value;

  return Array.from({ length: totalCells }, (_, i) => {
    const d = new Date(
      startObj.getFullYear(),
      startObj.getMonth(),
      startObj.getDate() + i,
    );
    const iso = toIso(d);
    return {
      date: d,
      iso,
      dayNum: d.getDate(),
      inMonth: d.getMonth() === month,
      isToday: iso === TODAY_ISO,
      isSelected: iso === focusIso.value,
      tasks: tasksByDate.value.get(iso) ?? [],
    };
  });
});

const weekDays = computed(() => {
  const offset = getMondayIndex(focusDate.value);
  const monday = new Date(
    focusDate.value.getFullYear(),
    focusDate.value.getMonth(),
    focusDate.value.getDate() - offset,
  );

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + i,
    );
    const iso = toIso(d);
    return {
      date: d,
      iso,
      weekday: WEEKDAYS_SHORT[i]!,
      dayNum: d.getDate(),
      isToday: iso === TODAY_ISO,
      isSelected: iso === focusIso.value,
      tasks: tasksByDate.value.get(iso) ?? [],
    };
  });
});

const dayTasks = computed(() => tasksByDate.value.get(focusIso.value) ?? []);

const resolveColor = (color: string) => {
  if (!color) return "#191919";
  if (color.startsWith("#")) return color;
  return NAMED_COLORS[color.toLowerCase()] || "#191919";
};

const getStatusLabel = (statusId: number) =>
  SUBMISSION_STATUS_LABELS[statusId] ?? `Estado ${statusId}`;

const getStatusDot = (statusId: number) =>
  SUBMISSION_STATUS_DOT[statusId] ?? "bg-ink-muted";

const getInitials = (name: string) => {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
};

const goToday = () => {
  focusDate.value = getLocalToday();
};

const stepDate = (delta: number) => {
  const d = focusDate.value;
  if (viewMode.value === "day") {
    focusDate.value = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
  } else if (viewMode.value === "week") {
    focusDate.value = new Date(
      d.getFullYear(),
      d.getMonth(),
      d.getDate() + delta * 7,
    );
  } else {
    focusDate.value = new Date(d.getFullYear(), d.getMonth() + delta, 1);
  }
};

const openDayView = (d: Date) => {
  focusDate.value = d;
  viewMode.value = "day";
};

const openTaskPage = (task: CalendarTaskItem) => {
  const sectionTarget = task.sectionSlug || "general";
  const query = task.submissionId ? `?submission=${task.submissionId}` : "";
  navigateTo(
    `/spaces/${spaceSlug.value}/modules/${sectionTarget}/tasks/${task.id}${query}`,
  );
};

const handleSectionFilter = (val: string | number) => {
  selectedSectionId.value = Number(val) || 0;
};

const handleStatusFilter = (val: string | number) => {
  selectedStatusId.value = Number(val) || 0;
};

const handleAssigneeFilter = (val: string | number) => {
  selectedAssigneeId.value = Number(val) || 0;
};

let lastFetchKey = "";
let searchTimer: ReturnType<typeof setTimeout> | null = null;

const fetchCalendar = async (force = false) => {
  if (!spaceSlug.value) return;
  const query: CalendarQueryParams = {
    startDate: activeRange.value.startDate,
    endDate: activeRange.value.endDate,
    view: viewMode.value,
    sectionId: selectedSectionId.value || undefined,
    statusId: selectedStatusId.value || undefined,
    assigneeId: isManager.value && selectedAssigneeId.value
      ? selectedAssigneeId.value
      : undefined,
    search: workspaceStore.globalSearch.trim() || undefined,
  };

  const fetchKey = JSON.stringify({
    slug: spaceSlug.value,
    startDate: query.startDate,
    endDate: query.endDate,
    sectionId: query.sectionId ?? 0,
    statusId: query.statusId ?? 0,
    assigneeId: query.assigneeId ?? 0,
    search: query.search ?? "",
  });

  if (!force && fetchKey === lastFetchKey) return;
  lastFetchKey = fetchKey;

  await taskStore.getSpaceCalendar(spaceSlug.value, query);
};

const loadCatalogs = async () => {
  if (!spaceSlug.value) return;
  const jobs: Promise<unknown>[] = [
    taskStore.getSubmissionStatuses(),
    sectionStore.getSectionsBySpace(spaceSlug.value),
  ];
  if (isManager.value) {
    jobs.push(spaceStore.getSpaceMembers(spaceSlug.value));
  }
  await Promise.allSettled(jobs);
};

watch(
  [spaceSlug, isManager],
  async ([slug]) => {
    if (!slug) return;
    lastFetchKey = "";
    await loadCatalogs();
    await fetchCalendar(true);
  },
  { immediate: true },
);

watch(
  [
    () => activeRange.value.startDate,
    () => activeRange.value.endDate,
    selectedSectionId,
    selectedStatusId,
    selectedAssigneeId,
  ],
  () => {
    fetchCalendar();
  },
);

watch(
  () => workspaceStore.globalSearch,
  () => {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      fetchCalendar();
    }, 300);
  },
);

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>

<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <div class="flex items-center gap-2.5">
        <h1 class="min-w-36 text-base font-semibold tracking-tight text-ink">
          {{ headerTitle }}
        </h1>
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="ui-btn-secondary size-7 p-0 text-ink-secondary hover:text-ink"
            title="Anterior"
            @click="stepDate(-1)"
          >
            <ChevronLeft class="size-3.5" :stroke-width="1.75" />
          </button>
          <button
            type="button"
            class="ui-btn-secondary size-7 p-0 text-ink-secondary hover:text-ink"
            title="Siguiente"
            @click="stepDate(1)"
          >
            <ChevronRight class="size-3.5" :stroke-width="1.75" />
          </button>
        </div>
      </div>

      <div
        class="inline-flex items-center rounded-full border border-border bg-canvas p-1"
      >
        <button
          v-for="tab in VIEW_TABS"
          :key="tab.id"
          type="button"
          class="rounded-full px-4 py-1.5 text-xs font-medium transition-all sm:px-5"
          :class="
            viewMode === tab.id
              ? 'border border-border bg-surface text-ink shadow-ui-xs'
              : 'border border-transparent text-ink-secondary hover:text-ink'
          "
          @click="viewMode = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          class="ui-btn-secondary h-8 px-4 text-xs"
          @click="goToday"
        >
          Hoy
        </button>
      </div>
    </div>

    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-canvas/50 px-6 py-3"
    >
      <div class="flex flex-wrap items-center gap-2.5">
        <div v-if="sectionFilterOptions.length > 1" class="w-44">
          <AtomsDynamicDropdown
            :model-value="selectedSectionId"
            :options="sectionFilterOptions"
            default-label="Todos los módulos"
            @change="handleSectionFilter"
          />
        </div>

        <div v-if="statusFilterOptions.length" class="w-44">
          <AtomsDynamicDropdown
            :model-value="selectedStatusId"
            :options="statusFilterOptions"
            default-label="Todos los estados"
            @change="handleStatusFilter"
          />
        </div>

        <div v-if="isManager && assigneeFilterOptions.length > 1" class="w-44">
          <AtomsDynamicDropdown
            :model-value="selectedAssigneeId"
            :options="assigneeFilterOptions"
            default-label="Todos los asignados"
            @change="handleAssigneeFilter"
          />
        </div>
      </div>

      <span class="text-2xs font-medium tabular-nums text-ink-muted">
        {{ loading ? "Actualizando..." : `${calendarItems.length} entregas en el periodo` }}
      </span>
    </div>

    <div v-if="viewMode === 'month'" class="overflow-x-auto">
      <div class="min-w-195">
        <div class="grid grid-cols-7 border-b border-border-subtle">
          <div
            v-for="(day, idx) in WEEKDAYS_SHORT"
            :key="day"
            class="border-r border-border-subtle py-2.5 text-center text-xs font-medium last:border-r-0"
            :class="
              idx === getMondayIndex(focusDate)
                ? 'font-semibold text-ink'
                : 'text-ink-secondary'
            "
          >
            {{ day }}
          </div>
        </div>

        <div class="grid grid-cols-7">
          <div
            v-for="cell in monthCells"
            :key="cell.iso"
            class="group relative flex min-h-33 flex-col border-b border-r border-border-subtle p-2.5 transition-colors hover:bg-canvas/50 [&:nth-child(7n)]:border-r-0"
          >
            <div class="mb-2 flex items-center justify-between">
              <button
                type="button"
                class="flex size-6 items-center justify-center rounded-full text-xs tabular-nums transition-colors"
                :class="
                  cell.isToday
                    ? 'bg-primary font-semibold text-primary-fg shadow-ui-btn'
                    : cell.inMonth
                      ? 'font-medium text-ink hover:bg-surface-subtle'
                      : 'text-ink-faint hover:bg-surface-subtle'
                "
                title="Abrir vista diaria"
                @click="openDayView(cell.date)"
              >
                {{ cell.dayNum }}
              </button>

              <span
                v-if="cell.tasks.length"
                class="text-[10px] tabular-nums text-ink-muted"
              >
                {{ cell.tasks.length }}
              </span>
            </div>

            <ul class="space-y-1.5">
              <li
                v-for="task in cell.tasks.slice(0, 3)"
                :key="`${task.id}-${task.submissionId}`"
              >
                <button
                  type="button"
                  class="flex w-full items-center justify-between gap-1.5 rounded-md border border-border-subtle bg-canvas px-1.5 py-1 text-left text-[11px] transition-colors hover:border-border hover:bg-surface"
                  @click="openTaskPage(task)"
                >
                  <span class="flex min-w-0 items-center gap-1.5 font-medium text-ink">
                    <span
                      class="size-1.5 shrink-0 rounded-full"
                      :style="{ backgroundColor: resolveColor(task.color) }"
                    />
                    <span class="truncate">{{ task.title }}</span>
                  </span>
                  <span
                    class="size-1.5 shrink-0 rounded-full"
                    :class="getStatusDot(task.statusId)"
                    :title="getStatusLabel(task.statusId)"
                  />
                </button>
              </li>
            </ul>

            <button
              v-if="cell.tasks.length > 3"
              type="button"
              class="mt-1.5 px-1 text-left text-[10px] font-medium text-ink-muted hover:text-ink"
              @click="openDayView(cell.date)"
            >
              +{{ cell.tasks.length - 3 }} más
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="viewMode === 'week'" class="overflow-x-auto">
      <div class="min-w-215">
        <div class="grid grid-cols-7 border-b border-border-subtle">
          <button
            v-for="wd in weekDays"
            :key="wd.iso"
            type="button"
            class="flex items-center justify-center gap-1.5 border-r border-border-subtle py-3 text-xs transition-colors last:border-r-0 hover:bg-canvas/60"
            :class="
              wd.isToday
                ? 'font-semibold text-ink'
                : 'font-medium text-ink-secondary'
            "
            @click="openDayView(wd.date)"
          >
            <span>{{ wd.weekday }}</span>
            <span
              class="tabular-nums"
              :class="
                wd.isToday
                  ? 'rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-fg'
                  : 'text-ink'
              "
            >
              {{ wd.dayNum }}
            </span>
          </button>
        </div>

        <div class="grid min-h-115 grid-cols-7 divide-x divide-border-subtle">
          <div
            v-for="wd in weekDays"
            :key="wd.iso"
            class="flex flex-col gap-2 p-2.5"
            :class="wd.isToday ? 'bg-canvas/40' : ''"
          >
            <div
              v-if="!wd.tasks.length"
              class="flex flex-1 items-center justify-center py-8 text-[11px] text-ink-faint"
            >
              Sin entregas
            </div>

            <button
              v-for="task in wd.tasks"
              :key="`${task.id}-${task.submissionId}`"
              type="button"
              class="flex w-full flex-col gap-2 rounded-xl border border-border bg-canvas p-2.5 text-left transition-colors hover:border-ink-muted/50 hover:bg-surface"
              @click="openTaskPage(task)"
            >
              <div class="flex items-start gap-1.5">
                <span
                  class="mt-1 size-2 shrink-0 rounded-full"
                  :style="{ backgroundColor: resolveColor(task.color) }"
                />
                <div class="min-w-0 flex-1">
                  <p class="line-clamp-2 text-[11px] font-semibold leading-snug text-ink">
                    {{ task.title }}
                  </p>
                  <p class="mt-0.5 truncate text-[10px] text-ink-muted">
                    {{ task.sectionName || "Sin módulo" }}
                  </p>
                </div>
              </div>

              <div class="flex items-center justify-between gap-1.5 pt-0.5">
                <span
                  class="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-1.5 py-0.5 text-[9px] font-medium text-ink-secondary"
                >
                  <span
                    class="size-1.5 rounded-full"
                    :class="getStatusDot(task.statusId)"
                  />
                  {{ getStatusLabel(task.statusId) }}
                </span>

                <div
                  v-if="task.members.length"
                  class="flex -space-x-1.5"
                >
                  <span
                    v-for="member in task.members.slice(0, 3)"
                    :key="member.authId"
                    :title="member.name"
                    class="inline-flex size-5 items-center justify-center rounded-full border border-surface bg-surface-subtle text-[9px] font-semibold text-ink"
                  >
                    {{ getInitials(member.name) }}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="divide-y divide-border-subtle">
      <div class="grid grid-cols-7 gap-2 bg-canvas/50 px-6 py-3">
        <button
          v-for="wd in weekDays"
          :key="wd.iso"
          type="button"
          class="flex flex-col items-center justify-center rounded-2xl border py-2 transition-all"
          :class="
            wd.isSelected
              ? 'border-border bg-surface text-ink shadow-ui-xs'
              : 'border-transparent text-ink-secondary hover:bg-surface/60 hover:text-ink'
          "
          @click="focusDate = wd.date"
        >
          <span class="text-[10px] font-medium uppercase text-ink-muted">
            {{ wd.weekday }}
          </span>
          <span
            class="mt-1 flex size-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
            :class="
              wd.isToday
                ? 'bg-primary text-primary-fg'
                : wd.isSelected
                  ? 'text-ink'
                  : 'text-ink-secondary'
            "
          >
            {{ wd.dayNum }}
          </span>
          <span
            v-if="wd.tasks.length"
            class="mt-1 text-[10px] tabular-nums text-ink-muted"
          >
            {{ wd.tasks.length }}
            {{ wd.tasks.length === 1 ? "entrega" : "entregas" }}
          </span>
        </button>
      </div>

      <div
        class="flex items-center justify-between px-6 py-2.5 text-xs text-ink-secondary"
      >
        <span>
          <strong class="font-semibold tabular-nums text-ink">
            {{ dayTasks.length }}
          </strong>
          {{ dayTasks.length === 1 ? "entrega" : "entregas" }} ·
          <span class="tabular-nums">{{ focusIso }}</span>
        </span>
      </div>

      <div class="p-6">
        <div
          v-if="!dayTasks.length"
          class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-14 text-center"
        >
          <CalendarDays class="size-7 text-ink-muted" :stroke-width="1.5" />
          <p class="text-sm font-semibold text-ink">
            No hay entregas programadas para este día
          </p>
          <p class="text-xs text-ink-muted">
            Selecciona otra fecha en la barra superior o cambia a la vista semanal o mensual.
          </p>
        </div>

        <div v-else class="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <button
            v-for="task in dayTasks"
            :key="`${task.id}-${task.submissionId}`"
            type="button"
            class="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-canvas p-4 text-left transition-colors hover:border-ink-muted/50 hover:bg-surface"
            @click="openTaskPage(task)"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex min-w-0 items-start gap-2.5">
                <span
                  class="mt-1 size-2.5 shrink-0 rounded-full"
                  :style="{ backgroundColor: resolveColor(task.color) }"
                />
                <div class="min-w-0">
                  <p class="text-xs font-semibold leading-snug text-ink">
                    {{ task.title }}
                  </p>
                  <p class="mt-0.5 truncate text-2xs text-ink-muted">
                    {{ task.sectionName || "Sin módulo" }}
                  </p>
                </div>
              </div>

              <span
                class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 text-2xs font-medium text-ink-secondary"
              >
                <span
                  class="size-1.5 rounded-full"
                  :class="getStatusDot(task.statusId)"
                />
                {{ getStatusLabel(task.statusId) }}
              </span>
            </div>

            <div class="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
              <span
                class="inline-flex items-center gap-1 text-2xs text-ink-muted"
              >
                <Users
                  v-if="task.executionModeId === 2"
                  class="size-3"
                  :stroke-width="1.75"
                />
                {{
                  task.executionModeId === 2
                    ? "Colaborativa"
                    : task.assigneeName || "Sin asignar"
                }}
              </span>

              <div v-if="task.members.length" class="flex -space-x-1.5">
                <span
                  v-for="member in task.members.slice(0, 4)"
                  :key="member.authId"
                  :title="member.name"
                  class="inline-flex size-6 items-center justify-center rounded-full border border-surface bg-surface-subtle text-[10px] font-semibold text-ink"
                >
                  {{ getInitials(member.name) }}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
