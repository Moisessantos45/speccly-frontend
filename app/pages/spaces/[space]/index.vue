<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <div class="flex items-center gap-2.5">
        <span
          class="size-2.5 shrink-0 rounded-full"
          :style="{ backgroundColor: activeSpaceColor }"
        />
        <h1 class="truncate text-base font-semibold tracking-tight text-ink">
          {{ activeSpaceName }}
        </h1>
      </div>

      <NuxtLink
        :to="`/spaces/${slug}/modules`"
        class="ui-btn-secondary h-8 px-4 text-xs"
      >
        Ir a módulos
        <ArrowRight class="size-3.5" :stroke-width="1.75" />
      </NuxtLink>
    </div>

    <div class="space-y-6 p-6">
      <div class="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="rounded-2xl border border-border bg-canvas p-4"
        >
          <span class="text-xs font-medium text-ink-secondary">
            {{ stat.label }}
          </span>
          <p
            class="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-ink"
          >
            {{ stat.value }}
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div class="space-y-6 xl:col-span-8">
          <div class="rounded-2xl border border-border bg-surface">
            <div
              class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5"
            >
              <h2 class="text-sm font-semibold text-ink">
                Pendientes de revisión ({{ dashboard.reviewQueue.total }})
              </h2>
              <NuxtLink
                v-if="isManager"
                :to="`/spaces/${slug}/tasks`"
                class="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Ver todas
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>

            <div
              v-if="loading && !dashboard.reviewQueue.items.length"
              class="space-y-2.5 p-5"
            >
              <div
                v-for="n in 3"
                :key="n"
                class="h-12 animate-pulse rounded-xl bg-canvas"
              />
            </div>

            <div
              v-else-if="!dashboard.reviewQueue.items.length"
              class="px-5 py-8 text-center text-xs text-ink-muted"
            >
              No hay tareas pendientes de revisión.
            </div>

            <div v-else class="divide-y divide-border-subtle">
              <div
                v-for="task in dashboard.reviewQueue.items"
                :key="`${task.id}-${task.submissionId}`"
                class="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-canvas/70"
              >
                <div class="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    class="size-2 shrink-0 rounded-full"
                    :style="{ backgroundColor: resolveColor(task.color) }"
                  />
                  <div class="min-w-0 flex-1">
                    <button
                      type="button"
                      class="block max-w-full truncate text-left text-xs font-semibold text-ink hover:underline"
                      @click="openTaskDetail(task)"
                    >
                      {{ task.title }}
                    </button>
                    <p class="mt-0.5 truncate text-2xs text-ink-muted">
                      {{ task.sectionName || "Sin módulo" }} ·
                      {{ getStatusLabel(task.statusId) }}
                      <template v-if="task.dueDate">
                        · {{ formatShortDate(task.dueDate) }}
                      </template>
                    </p>
                  </div>
                </div>

                <div class="flex shrink-0 items-center gap-2.5">
                  <span
                    v-if="task.assigneeName"
                    class="hidden items-center gap-1.5 sm:inline-flex"
                  >
                    <span
                      class="inline-flex size-6 items-center justify-center rounded-full border border-border bg-canvas text-[10px] font-semibold text-ink"
                    >
                      {{ getInitials(task.assigneeName) }}
                    </span>
                    <span class="max-w-24 truncate text-2xs text-ink-secondary">
                      {{ task.assigneeName }}
                    </span>
                  </span>
                  <button
                    type="button"
                    class="ui-btn-secondary h-8 px-3 text-2xs font-semibold"
                    @click="openTaskDetail(task)"
                  >
                    {{ isManager ? "Revisar" : "Abrir" }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-border bg-surface">
            <div
              class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5"
            >
              <h2 class="text-sm font-semibold text-ink">
                Módulos ({{ dashboard.sections.total }})
              </h2>
              <NuxtLink
                :to="`/spaces/${slug}/modules`"
                class="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Ver todos
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>

            <div
              v-if="loading && !dashboard.sections.items.length"
              class="grid grid-cols-1 gap-3.5 p-5 sm:grid-cols-2"
            >
              <div
                v-for="n in 4"
                :key="n"
                class="h-24 animate-pulse rounded-2xl bg-canvas"
              />
            </div>

            <div
              v-else-if="!dashboard.sections.items.length"
              class="px-5 py-8 text-center text-xs text-ink-muted"
            >
              Aún no hay módulos en este Space.
            </div>

            <div v-else class="grid grid-cols-1 gap-3.5 p-5 sm:grid-cols-2">
              <NuxtLink
                v-for="mod in dashboard.sections.items"
                :key="mod.id"
                :to="`/spaces/${slug}/modules/${mod.slug}`"
                class="rounded-2xl border border-border bg-canvas p-4 transition-colors hover:bg-surface"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex min-w-0 items-center gap-2">
                    <span
                      class="size-2 shrink-0 rounded-full"
                      :style="{ backgroundColor: resolveColor(mod.color) }"
                    />
                    <h3 class="truncate text-xs font-semibold text-ink">
                      {{ mod.name }}
                    </h3>
                  </div>
                  <span class="text-xs font-semibold tabular-nums text-ink">
                    {{ mod.progress }}%
                  </span>
                </div>

                <div
                  class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border-subtle"
                >
                  <div
                    class="h-full rounded-full bg-ink transition-all"
                    :style="{ width: `${mod.progress}%` }"
                  />
                </div>

                <p class="mt-2 text-2xs tabular-nums text-ink-muted">
                  {{ mod.totalTasks }} tareas
                </p>
              </NuxtLink>
            </div>
          </div>
        </div>

        <div class="space-y-6 xl:col-span-4">
          <div class="rounded-2xl border border-border bg-surface">
            <div
              class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5"
            >
              <h2 class="text-sm font-semibold text-ink">Próximas tareas</h2>
              <NuxtLink
                :to="`/spaces/${slug}/calendar`"
                class="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Calendario
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>

            <div
              v-if="!dashboard.upcomingTasks.length"
              class="px-5 py-8 text-center text-xs text-ink-muted"
            >
              No hay entregas próximas programadas.
            </div>

            <div v-else class="divide-y divide-border-subtle px-5">
              <button
                v-for="task in dashboard.upcomingTasks"
                :key="`${task.id}-${task.submissionId}`"
                type="button"
                class="flex w-full items-center justify-between gap-3 py-3 text-left transition-opacity hover:opacity-80"
                @click="openTaskDetail(task)"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <span
                    class="size-2 shrink-0 rounded-full"
                    :style="{ backgroundColor: resolveColor(task.color) }"
                  />
                  <div class="min-w-0">
                    <p class="truncate text-xs font-medium text-ink">
                      {{ task.title }}
                    </p>
                    <p class="truncate text-[10px] text-ink-muted">
                      {{ task.sectionName || "Sin módulo" }}
                    </p>
                  </div>
                </div>
                <span class="shrink-0 text-2xs tabular-nums text-ink-muted">
                  {{ formatShortDate(task.dueDate) }}
                </span>
              </button>
            </div>
          </div>

          <div
            v-if="isManager"
            class="rounded-2xl border border-border bg-surface"
          >
            <div
              class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5"
            >
              <h2 class="text-sm font-semibold text-ink">
                Equipo ({{ dashboard.team.total }})
              </h2>
              <NuxtLink
                :to="`/spaces/${slug}/members`"
                class="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Ver equipo
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>

            <div
              v-if="!dashboard.team.members.length"
              class="px-5 py-8 text-center text-xs text-ink-muted"
            >
              Sin miembros activos todavía.
            </div>

            <div v-else class="divide-y divide-border-subtle px-5">
              <div
                v-for="member in dashboard.team.members"
                :key="member.authId"
                class="flex items-center justify-between gap-2.5 py-3"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <span
                    class="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-canvas text-[11px] font-semibold text-ink"
                  >
                    {{ getInitials(member.name) }}
                  </span>
                  <div class="min-w-0">
                    <p class="truncate text-xs font-medium text-ink">
                      {{ member.name }}
                    </p>
                    <p class="truncate text-[10px] text-ink-muted">
                      {{ member.email }}
                    </p>
                  </div>
                </div>
                <span class="shrink-0 text-2xs text-ink-muted">
                  {{ formatRoleName(member.roleName) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowRight } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const spaceStore = useSpaceStore();
const { currentSpace, dashboard, isManager, loading } = storeToRefs(spaceStore);

const slug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const activeSpaceName = computed(
  () => currentSpace.value?.name || spaceStore.formData.name || "Space",
);

const activeSpaceColor = computed(() =>
  resolveColor(currentSpace.value?.color || spaceStore.formData.color || "#191919"),
);

const stats = computed(() => [
  { label: "Tareas", value: dashboard.value.stats.totalTasks },
  { label: "En progreso", value: dashboard.value.stats.inProgress },
  { label: "Por revisar", value: dashboard.value.stats.pendingReview },
  { label: "Aprobadas", value: dashboard.value.stats.done },
]);

const resolveColor = (color: string) => {
  if (!color) return "#191919";
  if (color.startsWith("#")) return color;
  return NAMED_COLORS[color.toLowerCase()] || "#191919";
};

const getStatusLabel = (statusId: number) =>
  SUBMISSION_STATUS_LABELS[statusId] ?? `Estado ${statusId}`;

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

const formatRoleName = (roleName: string) => {
  const map: Record<string, string> = {
    OWNER: "Dueño",
    TECH_LEAD: "Tech Lead",
    DEVELOPER: "Developer",
    MEMBER: "Miembro",
  };
  return map[roleName.toUpperCase()] || roleName || "Miembro";
};

const formatShortDate = (iso: string) => {
  if (!iso) return "";
  const parts = iso.slice(0, 10).split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}`;
};

const openTaskDetail = (task: {
  id: number;
  submissionId: number;
  sectionSlug: string;
}) => {
  const sectionTarget = task.sectionSlug || "general";
  const query = task.submissionId ? `?submission=${task.submissionId}` : "";
  navigateTo(`/spaces/${slug.value}/modules/${sectionTarget}/tasks/${task.id}${query}`);
};

const loadDashboard = async (spaceSlug: string) => {
  if (!spaceSlug) return;
  await spaceStore.getSpaceDashboard(spaceSlug);
};

watch(
  slug,
  (val) => {
    loadDashboard(val);
  },
  { immediate: true },
);
</script>
