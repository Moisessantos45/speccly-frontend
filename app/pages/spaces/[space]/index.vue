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
                Pendientes de revisión ({{ reviewQueue.length }})
              </h2>
              <NuxtLink
                :to="`/spaces/${slug}/tasks?scope=review`"
                class="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Ver todas
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>

            <div
              v-if="!reviewQueue.length"
              class="px-5 py-8 text-center text-xs text-ink-muted"
            >
              No hay tareas pendientes de revisión.
            </div>

            <div v-else class="divide-y divide-border-subtle">
              <div
                v-for="task in reviewQueue"
                :key="task.id"
                class="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-canvas/70"
              >
                <div class="min-w-0 flex-1">
                  <button
                    type="button"
                    class="truncate text-left text-xs font-semibold text-ink hover:underline"
                    @click="navigateTo(`/spaces/${slug}/modules/${task.moduleId}/tasks/${task.id}`)"
                  >
                    {{ task.title }}
                  </button>
                  <p class="mt-0.5 text-2xs text-ink-muted">
                    {{ store.getModuleById(task.moduleId)?.name }} ·
                    {{ TASK_STATUS_META[task.status].label }}
                  </p>
                </div>

                <div class="flex items-center gap-2.5">
                  <WorkspaceMemberAvatar
                    v-if="store.getMemberById(task.assigneeId)"
                    :initials="store.getMemberById(task.assigneeId)!.initials"
                    :color="store.getMemberById(task.assigneeId)!.avatarColor"
                    size="sm"
                  />
                  <button
                    type="button"
                    class="ui-btn-secondary h-8 px-3 text-2xs font-semibold"
                    @click="navigateTo(`/spaces/${slug}/modules/${task.moduleId}/tasks/${task.id}`)"
                  >
                    Revisar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-border bg-surface">
            <div
              class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5"
            >
              <h2 class="text-sm font-semibold text-ink">Módulos</h2>
              <NuxtLink
                :to="`/spaces/${slug}/modules`"
                class="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Ver todos
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>

            <div
              v-if="!sectionsList.length"
              class="px-5 py-8 text-center text-xs text-ink-muted"
            >
              Aún no hay módulos en este Space.
            </div>

            <div v-else class="grid grid-cols-1 gap-3.5 p-5 sm:grid-cols-2">
              <NuxtLink
                v-for="mod in sectionsList.slice(0, 4)"
                :key="mod.id"
                :to="`/spaces/${slug}/modules/${mod.slug}`"
                class="rounded-2xl border border-border bg-canvas p-4 transition-colors hover:bg-surface"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex min-w-0 items-center gap-2">
                    <span
                      class="size-2 shrink-0 rounded-full"
                      :style="{
                        backgroundColor: mod.color?.startsWith('#')
                          ? mod.color
                          : '#191919',
                      }"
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

            <div class="divide-y divide-border-subtle px-5">
              <button
                v-for="task in upcomingTasks"
                :key="task.id"
                type="button"
                class="flex w-full items-center justify-between gap-3 py-3 text-left transition-opacity hover:opacity-80"
                @click="navigateTo(`/spaces/${slug}/modules/${task.moduleId}/tasks/${task.id}`)"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <span
                    class="size-2 shrink-0 rounded-full"
                    :class="TAG_STYLES[task.color].dot"
                  />
                  <span class="truncate text-xs font-medium text-ink">
                    {{ task.title }}
                  </span>
                </div>
                <span class="shrink-0 text-2xs tabular-nums text-ink-muted">
                  {{ task.dueDate.slice(5) }} · {{ task.startTime }}
                </span>
              </button>
            </div>
          </div>

          <div class="rounded-2xl border border-border bg-surface">
            <div
              class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5"
            >
              <h2 class="text-sm font-semibold text-ink">
                Equipo ({{ store.activeSpaceMembers.length }})
              </h2>
              <NuxtLink
                :to="`/spaces/${slug}/members`"
                class="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Ver equipo
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>

            <div class="divide-y divide-border-subtle px-5">
              <div
                v-for="member in store.activeSpaceMembers.slice(0, 5)"
                :key="member.id"
                class="flex items-center justify-between gap-2.5 py-3"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <WorkspaceMemberAvatar
                    :initials="member.initials"
                    :color="member.avatarColor"
                    size="sm"
                  />
                  <p class="truncate text-xs font-medium text-ink">
                    {{ member.name }}
                  </p>
                </div>
                <span class="shrink-0 text-2xs text-ink-muted">
                  {{ member.role === "admin" ? "Admin" : "Miembro" }}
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
const store = useWorkspaceStore();
const spaceStore = useSpaceStore();
const sectionStore = useSectionStore();
const { currentSpace } = storeToRefs(spaceStore);
const { sectionsList } = storeToRefs(sectionStore);

const slug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

watch(
  slug,
  (val) => {
    if (val) sectionStore.getSectionsBySpace(val);
  },
  { immediate: true },
);

const activeSpaceName = computed(
  () =>
    currentSpace.value?.name ||
    spaceStore.formData.name ||
    store.activeSpace.name,
);

const activeSpaceColor = computed(
  () => currentSpace.value?.color || spaceStore.formData.color || "#191919",
);

const totalTasks = computed(() => store.activeSpaceTasks.length);
const inProgressCount = computed(
  () => store.activeSpaceTasks.filter((t) => t.status === "in_progress").length,
);
const approvedCount = computed(
  () => store.activeSpaceTasks.filter((t) => t.status === "approved").length,
);

const reviewQueue = computed(() =>
  store.activeSpaceTasks.filter(
    (t) => t.status === "in_review" || t.status === "changes_requested",
  ),
);

const upcomingTasks = computed(() =>
  [...store.activeSpaceTasks]
    .sort((a, b) =>
      `${a.dueDate} ${a.startTime}`.localeCompare(
        `${b.dueDate} ${b.startTime}`,
      ),
    )
    .slice(0, 5),
);

const stats = computed(() => [
  { label: "Tareas", value: totalTasks.value },
  { label: "En progreso", value: inProgressCount.value },
  { label: "Por revisar", value: store.pendingReviewCount },
  { label: "Aprobadas", value: approvedCount.value },
]);
</script>
