<script setup lang="ts">
import { ChevronLeft, ChevronRight, Plus } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

type CalendarView = "day" | "week" | "month" | "year";

const store = useWorkspaceStore();

const TODAY_ISO = "2026-12-08";
const viewMode = ref<CalendarView>("month");
const focusDate = ref(new Date(2026, 11, 8));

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
const WEEKDAYS_MINI = ["LU", "MA", "MI", "JU", "VI", "SA", "DO"];
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8);

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatHour(h: number): string {
  return `${String(h).padStart(2, "0")}:00`;
}

function getMondayIndex(d: Date): number {
  return (d.getDay() + 6) % 7;
}

const focusIso = computed(() => toIso(focusDate.value));

const headerTitle = computed(() => {
  const y = focusDate.value.getFullYear();
  const m = MONTHS_ES[focusDate.value.getMonth()];
  if (viewMode.value === "year") return `${m} ${y}`;
  if (viewMode.value === "day") {
    return `${focusDate.value.getDate()} de ${m} ${y}`;
  }
  return `${m} ${y}`;
});

const filteredTasks = computed(() => {
  const q = store.globalSearch.trim().toLowerCase();
  if (!q) return store.activeSpaceTasks;
  return store.activeSpaceTasks.filter((t) =>
    t.title.toLowerCase().includes(q)
  );
});

const tasksByDate = computed(() => {
  const map = new Map<string, WorkspaceTask[]>();
  for (const task of filteredTasks.value) {
    const arr = map.get(task.dueDate) ?? [];
    arr.push(task);
    map.set(task.dueDate, arr);
  }
  for (const arr of map.values()) {
    arr.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }
  return map;
});

const monthCells = computed(() => {
  const year = focusDate.value.getFullYear();
  const month = focusDate.value.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = getMondayIndex(firstDay);
  const startDate = new Date(year, month, 1 - startOffset);

  const cells: Array<{
    date: Date;
    iso: string;
    dayNum: number;
    inMonth: boolean;
    isToday: boolean;
    isSelected: boolean;
    tasks: WorkspaceTask[];
  }> = [];

  for (let i = 0; i < 35; i++) {
    const d = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + i
    );
    const iso = toIso(d);
    cells.push({
      date: d,
      iso,
      dayNum: d.getDate(),
      inMonth: d.getMonth() === month,
      isToday: iso === TODAY_ISO,
      isSelected: iso === focusIso.value,
      tasks: tasksByDate.value.get(iso) ?? [],
    });
  }
  return cells;
});

const weekDays = computed(() => {
  const offset = getMondayIndex(focusDate.value);
  const monday = new Date(
    focusDate.value.getFullYear(),
    focusDate.value.getMonth(),
    focusDate.value.getDate() - offset
  );

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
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

function getTasksForSlot(iso: string, hour: number): WorkspaceTask[] {
  const list = tasksByDate.value.get(iso) ?? [];
  return list.filter((t) => {
    const h = Number(t.startTime.split(":")[0] ?? 9);
    return h === hour;
  });
}

const yearMonths = computed(() => {
  const year = focusDate.value.getFullYear();
  return Array.from({ length: 12 }, (_, monthIdx) => {
    const first = new Date(year, monthIdx, 1);
    const offset = getMondayIndex(first);
    const start = new Date(year, monthIdx, 1 - offset);
    const days = Array.from({ length: 35 }, (_, i) => {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toIso(d);
      return {
        date: d,
        iso,
        dayNum: d.getDate(),
        inMonth: d.getMonth() === monthIdx,
        isToday: iso === TODAY_ISO,
        hasTasks: (tasksByDate.value.get(iso)?.length ?? 0) > 0,
      };
    });
    return {
      monthIdx,
      name: MONTHS_ES[monthIdx]!,
      days,
    };
  });
});

function goToday() {
  focusDate.value = new Date(2026, 11, 8);
}

function stepDate(delta: number) {
  const d = focusDate.value;
  if (viewMode.value === "day") {
    focusDate.value = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
  } else if (viewMode.value === "week") {
    focusDate.value = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta * 7);
  } else if (viewMode.value === "month") {
    focusDate.value = new Date(d.getFullYear(), d.getMonth() + delta, 1);
  } else {
    focusDate.value = new Date(d.getFullYear() + delta, d.getMonth(), 1);
  }
}

function openDayView(d: Date) {
  focusDate.value = d;
  viewMode.value = "day";
}

function openCreateForSlot(iso: string, hour?: number) {
  store.openNewTaskModal({
    dueDate: iso,
    startTime: hour !== undefined ? formatHour(hour) : "10:00",
  });
}
</script>

<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <div class="flex items-center gap-2.5">
        <h1 class="min-w-[140px] text-base font-semibold tracking-tight text-ink">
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
          v-for="tab in [
            { id: 'day', label: 'Día' },
            { id: 'week', label: 'Semana' },
            { id: 'month', label: 'Mes' },
            { id: 'year', label: 'Año' },
          ] as const"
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
        <button
          type="button"
          class="ui-btn-primary h-8 px-4 text-xs"
          @click="openCreateForSlot(focusIso)"
        >
          <Plus class="size-3.5" :stroke-width="2" />
          Nueva tarea
        </button>
      </div>
    </div>

    <div v-if="viewMode === 'month'" class="overflow-x-auto">
      <div class="min-w-[780px]">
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
            class="group relative flex min-h-[132px] flex-col border-b border-r border-border-subtle p-2.5 transition-colors hover:bg-canvas/50 [&:nth-child(7n)]:border-r-0"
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

              <button
                type="button"
                class="flex size-5 items-center justify-center rounded-full text-ink-muted opacity-0 transition-opacity hover:bg-surface-subtle hover:text-ink group-hover:opacity-100"
                title="Crear tarea este día"
                @click="openCreateForSlot(cell.iso)"
              >
                <Plus class="size-3" :stroke-width="2" />
              </button>
            </div>

            <ul class="space-y-1.5">
              <li
                v-for="task in cell.tasks.slice(0, 3)"
                :key="task.id"
              >
                <button
                  type="button"
                  class="flex w-full items-center justify-between gap-1.5 rounded-md px-1 py-0.5 text-left text-[11px] transition-colors hover:bg-surface-subtle"
                  @click="store.openTaskDetail(task.id)"
                >
                  <span
                    class="flex min-w-0 items-center gap-1.5 font-medium"
                    :class="TAG_STYLES[task.color].text"
                  >
                    <span
                      class="size-1.5 shrink-0 rounded-full"
                      :class="TAG_STYLES[task.color].dot"
                    />
                    <span class="truncate">{{ task.title }}</span>
                  </span>
                  <span class="shrink-0 tabular-nums text-[10px] font-medium text-ink-secondary">
                    {{ task.startTime }}
                  </span>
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

    <div v-else-if="viewMode === 'day'" class="divide-y divide-border-subtle">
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
            {{ wd.tasks.length }} tareas
          </span>
        </button>
      </div>

      <div class="flex items-center justify-between px-6 py-2.5 text-xs text-ink-secondary">
        <span>
          <strong class="font-semibold text-ink tabular-nums">{{ dayTasks.length }}</strong>
          tareas · <span class="tabular-nums">{{ focusIso }}</span>
        </span>
      </div>

      <div class="divide-y divide-border-subtle">
        <div
          v-for="hour in HOURS"
          :key="hour"
          class="group grid grid-cols-[72px_1fr] min-h-[76px]"
        >
          <div
            class="border-r border-border-subtle px-3 py-3 text-right text-[11px] font-medium tabular-nums text-ink-muted"
          >
            {{ formatHour(hour) }}
          </div>

          <div class="relative flex flex-col gap-2 p-2.5">
            <div
              v-if="getTasksForSlot(focusIso, hour).length"
              class="grid grid-cols-1 gap-2.5 md:grid-cols-2"
            >
              <button
                v-for="task in getTasksForSlot(focusIso, hour)"
                :key="task.id"
                type="button"
                class="flex flex-col justify-between gap-2.5 rounded-event border p-3 text-left transition-opacity hover:opacity-90"
                :class="TAG_STYLES[task.color].card"
                @click="store.openTaskDetail(task.id)"
              >
                <div class="min-w-0">
                  <p class="text-xs font-semibold leading-snug">
                    {{ task.title }}
                  </p>
                  <p class="mt-0.5 truncate text-[11px] opacity-80">
                    {{ store.getModuleById(task.moduleId)?.name }}
                  </p>
                </div>

                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 tabular-nums">
                    <span
                      class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      :class="TAG_STYLES[task.color].pill"
                    >
                      {{ task.startTime }}
                    </span>
                    <span
                      class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      :class="TAG_STYLES[task.color].pill"
                    >
                      {{ task.endTime }}
                    </span>
                  </div>

                  <div class="flex -space-x-1.5">
                    <WorkspaceMemberAvatar
                      v-for="cid in task.collaboratorIds.slice(0, 4)"
                      :key="cid"
                      :initials="store.getMemberById(cid)?.initials ?? 'U'"
                      :color="store.getMemberById(cid)?.avatarColor ?? 'blue'"
                      size="xs"
                      ring
                    />
                  </div>
                </div>
              </button>
            </div>

            <button
              v-else
              type="button"
              class="flex h-full min-h-[48px] w-full items-center gap-1.5 rounded-xl border border-dashed border-transparent px-3 text-2xs text-ink-muted opacity-0 transition-all hover:border-border hover:bg-canvas hover:text-ink group-hover:opacity-100"
              @click="openCreateForSlot(focusIso, hour)"
            >
              <Plus class="size-3.5" :stroke-width="1.75" />
              Programar tarea a las {{ formatHour(hour) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="viewMode === 'week'" class="overflow-x-auto">
      <div class="min-w-[900px]">
        <div class="grid grid-cols-[64px_repeat(7,1fr)] border-b border-border-subtle">
          <div class="border-r border-border-subtle" />
          <button
            v-for="wd in weekDays"
            :key="wd.iso"
            type="button"
            class="flex items-center justify-center gap-1.5 border-r border-border-subtle py-3 text-xs transition-colors last:border-r-0 hover:bg-canvas/60"
            :class="wd.isToday ? 'font-semibold text-ink' : 'font-medium text-ink-secondary'"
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

        <div class="divide-y divide-border-subtle">
          <div
            v-for="hour in HOURS"
            :key="hour"
            class="grid grid-cols-[64px_repeat(7,1fr)] min-h-[78px]"
          >
            <div
              class="border-r border-border-subtle px-2.5 py-2.5 text-right text-[11px] font-medium tabular-nums text-ink-muted"
            >
              {{ formatHour(hour) }}
            </div>

            <div
              v-for="wd in weekDays"
              :key="wd.iso + hour"
              class="group relative space-y-1.5 border-r border-border-subtle p-1.5 last:border-r-0 hover:bg-canvas/40"
            >
              <button
                v-for="task in getTasksForSlot(wd.iso, hour)"
                :key="task.id"
                type="button"
                class="flex w-full flex-col justify-between gap-2 rounded-event border p-2 text-left transition-opacity hover:opacity-90"
                :class="TAG_STYLES[task.color].card"
                @click="store.openTaskDetail(task.id)"
              >
                <span class="line-clamp-2 text-[11px] font-semibold leading-tight">
                  {{ task.title }}
                </span>
                <div class="space-y-1.5">
                  <div class="flex -space-x-1.5">
                    <WorkspaceMemberAvatar
                      v-for="cid in task.collaboratorIds.slice(0, 3)"
                      :key="cid"
                      :initials="store.getMemberById(cid)?.initials ?? 'U'"
                      :color="store.getMemberById(cid)?.avatarColor ?? 'blue'"
                      size="xs"
                      ring
                    />
                  </div>
                  <div class="flex items-center gap-1 tabular-nums">
                    <span
                      class="rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
                      :class="TAG_STYLES[task.color].pill"
                    >
                      {{ task.startTime }}
                    </span>
                    <span
                      class="rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
                      :class="TAG_STYLES[task.color].pill"
                    >
                      {{ task.endTime }}
                    </span>
                  </div>
                </div>
              </button>

              <button
                v-if="!getTasksForSlot(wd.iso, hour).length"
                type="button"
                class="flex h-full min-h-[54px] w-full items-center justify-center rounded-lg text-ink-muted opacity-0 transition-opacity hover:bg-surface-subtle group-hover:opacity-100"
                :title="`Nueva tarea ${wd.iso} ${formatHour(hour)}`"
                @click="openCreateForSlot(wd.iso, hour)"
              >
                <Plus class="size-3.5" :stroke-width="1.75" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-x-8 gap-y-8 p-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div
        v-for="m in yearMonths"
        :key="m.monthIdx"
        class="space-y-3"
      >
        <h3 class="text-xs font-semibold text-ink">
          {{ m.name }}
        </h3>
        <div class="grid grid-cols-7 gap-y-1.5 text-center tabular-nums">
          <span
            v-for="wd in WEEKDAYS_MINI"
            :key="wd"
            class="text-[10px] font-medium uppercase text-ink-muted"
          >
            {{ wd }}
          </span>

          <button
            v-for="d in m.days"
            :key="d.iso"
            type="button"
            class="relative mx-auto flex size-7 items-center justify-center rounded-lg text-[11px] transition-colors"
            :class="
              d.isToday
                ? 'bg-primary font-semibold text-primary-fg shadow-ui-btn'
                : d.inMonth
                  ? 'font-medium text-ink hover:bg-surface-subtle'
                  : 'text-ink-faint'
            "
            @click="openDayView(d.date)"
          >
            {{ d.dayNum }}
            <span
              v-if="d.hasTasks && d.inMonth && !d.isToday"
              class="absolute top-1 left-1 size-1 rounded-full bg-ink"
            />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
