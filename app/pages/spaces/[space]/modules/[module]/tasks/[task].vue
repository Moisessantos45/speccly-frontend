<script setup lang="ts">
import { useToast } from "vue-toastification";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Lock,
  MessageSquare,
  Pencil,
  Save,
  Send,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-vue-next";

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
const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const userStore = useUserStore();
const spaceStore = useSpaceStore();
const sectionStore = useSectionStore();
const taskStore = useTaskStore();

const { isManager, activeMembersList } = storeToRefs(spaceStore);
const { currentSection } = storeToRefs(sectionStore);
const {
  currentTask,
  commentsList,
  submissionStatuses,
  loading,
} = storeToRefs(taskStore);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const moduleSlug = computed(() =>
  typeof route.params.module === "string" ? route.params.module : "",
);

const taskId = computed(() => {
  const raw = route.params.task;
  return typeof raw === "string" ? parseInt(raw, 10) : 0;
});

const selectedSubmissionId = ref<number>(0);
const isEditingContent = ref(false);
const draftContent = ref("");
const commentInput = ref("");
const hasLoaded = ref(false);
const showSkeleton = useDelayedLoading(loading);

const showEditTaskModal = ref(false);
const showAssigneesModal = ref(false);
const loadingMembers = ref(false);
const selectedToAdd = ref<number[]>([]);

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

const editMinDate = computed(() => {
  const existing = currentTask.value?.dueDate?.slice(0, 10) || "";
  if (existing && existing < todayIso.value) return existing;
  return todayIso.value;
});

const activeSubmission = computed<TaskSubmission | null>(() => {
  const list = currentTask.value?.submissions ?? [];
  if (!list.length) return null;
  return (
    list.find((s) => s.id === selectedSubmissionId.value) ?? list[0] ?? null
  );
});

const isCancelled = computed(() => activeSubmission.value?.statusId === 9);

const currentAuthId = computed(() => Number(authStore.authData?.id || 0));

const isAssignedToActiveSubmission = computed(() => {
  const sub = activeSubmission.value;
  if (!sub || !currentAuthId.value) return false;
  if (sub.assigneeId === currentAuthId.value) return true;
  return sub.memberIds.includes(currentAuthId.value);
});

const canEditContent = computed(
  () =>
    Boolean(activeSubmission.value) &&
    !isCancelled.value &&
    (isManager.value || isAssignedToActiveSubmission.value),
);

const allowedStatusIds = computed<number[]>(() => {
  if (!currentTask.value || !activeSubmission.value) return [];
  if (isManager.value) return [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (isCancelled.value) return [9];
  if (currentTask.value.requiresReview) return [2, 3, 5, 6];
  return [1, 5, 8, 9];
});

const statusDropdownOptions = computed<DropdownOption[]>(() => {
  const allowed = new Set(allowedStatusIds.value);
  if (activeSubmission.value) {
    allowed.add(activeSubmission.value.statusId);
  }
  const source = submissionStatuses.value.filter((s) => s.id > 0);
  const items = source.length
    ? source
    : Object.entries(SUBMISSION_STATUS_LABELS).map(([id, label]) => ({
        id: Number(id),
        label,
      }));

  return items
    .filter((s) => allowed.has(s.id))
    .map((s) => ({
      id: s.id,
      label: SUBMISSION_STATUS_LABELS[s.id] || s.label,
      dotClass: SUBMISSION_STATUS_DOT[s.id] || "bg-ink-muted",
    }));
});

const canChangeStatus = computed(() => {
  if (!activeSubmission.value) return false;
  if (isManager.value) return true;
  if (isCancelled.value) return false;
  return isAssignedToActiveSubmission.value;
});

const spaceParticipants = computed(() => {
  const list: Array<{ authId: number; name: string; email: string }> = [];
  const seen = new Set<number>();

  if (currentAuthId.value > 0) {
    const first = userStore.dataForm?.firstName?.trim() || "";
    const last = userStore.dataForm?.lastName?.trim() || "";
    const selfName =
      `${first} ${last}`.trim() || authStore.authData?.email || "Tú";
    seen.add(currentAuthId.value);
    list.push({
      authId: currentAuthId.value,
      name: selfName,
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

const getMemberNameByAuthId = (authId: number | null) => {
  if (!authId) return "Equipo colaborativo";
  const found = spaceParticipants.value.find((m) => m.authId === authId);
  if (found) {
    return authId === currentAuthId.value ? `${found.name} (Tú)` : found.name;
  }
  return `Usuario #${authId}`;
};

const getSubmissionTabLabel = (sub: TaskSubmission, index: number) => {
  if (currentTask.value?.executionModeId === 2) {
    return `Entrega grupal (${sub.memberIds.length})`;
  }
  return getMemberNameByAuthId(sub.assigneeId) || `Entrega #${index + 1}`;
};

const currentAssignedAuthIds = computed<number[]>(() => {
  const task = currentTask.value;
  if (!task) return [];
  if (task.executionModeId === 2) {
    return activeSubmission.value?.memberIds ?? task.submissions[0]?.memberIds ?? [];
  }
  return task.submissions
    .filter((s) => s.statusId !== 9 && s.assigneeId)
    .map((s) => s.assigneeId as number);
});

const addableMembers = computed(() => {
  const assigned = new Set(currentAssignedAuthIds.value);
  return spaceParticipants.value.filter(
    (m) => m.authId > 0 && !assigned.has(m.authId),
  );
});

const formatDateTime = (raw: string | null) => {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const selectSubmission = async (subId: number) => {
  selectedSubmissionId.value = subId;
  isEditingContent.value = false;
  router.replace({ query: { ...route.query, submission: String(subId) } });
  await taskStore.getSubmissionComments(subId);
};

const loadSpaceParticipants = async () => {
  if (!isManager.value || !spaceSlug.value) return;
  loadingMembers.value = true;
  try {
    await spaceStore.getActiveSpaceMembers(spaceSlug.value);
  } finally {
    loadingMembers.value = false;
  }
};

const loadAll = async () => {
  if (!taskId.value) return;

  const jobs: Promise<unknown>[] = [
    taskStore.getSubmissionStatuses(),
    taskStore.getExecutionModes(),
    taskStore.getTaskById(taskId.value),
  ];
  if (moduleSlug.value && currentSection.value?.slug !== moduleSlug.value) {
    jobs.push(sectionStore.getSectionBySlug(moduleSlug.value));
  }
  if (isManager.value && spaceSlug.value) {
    jobs.push(loadSpaceParticipants());
  }

  await Promise.allSettled(jobs);
  hasLoaded.value = true;

  const subs = currentTask.value?.submissions ?? [];
  if (!subs.length) return;

  const querySub =
    typeof route.query.submission === "string"
      ? parseInt(route.query.submission, 10)
      : 0;
  const matched = subs.find((s) => s.id === querySub);
  selectedSubmissionId.value = matched ? matched.id : subs[0]!.id;
  await taskStore.getSubmissionComments(selectedSubmissionId.value);
};

const startEditContent = () => {
  if (!activeSubmission.value || !canEditContent.value) return;
  draftContent.value = activeSubmission.value.content || "";
  isEditingContent.value = true;
};

const saveContent = async () => {
  if (!activeSubmission.value) return;
  const result = await taskStore.updateSubmissionContent(
    activeSubmission.value.id,
    draftContent.value,
  );
  if (result.isSuccess) {
    toast.success(result.getValue || "Entregable guardado.");
    isEditingContent.value = false;
  } else {
    toast.error(result.getError?.msg || "No se pudo guardar el contenido.");
  }
};

const handleStatusChange = async (value: string | number) => {
  if (!activeSubmission.value || !currentTask.value) return;
  const newStatusId = Number(value);
  if (!newStatusId || newStatusId === activeSubmission.value.statusId) return;

  const result = await taskStore.updateSubmissionStatus(
    activeSubmission.value.id,
    newStatusId,
    currentTask.value.id,
  );
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "No se pudo cambiar el estado.");
  }
};

const handleSendComment = async () => {
  if (!activeSubmission.value || !commentInput.value.trim()) return;
  const result = await taskStore.addSubmissionComment(
    activeSubmission.value.id,
    commentInput.value,
  );
  if (result.isSuccess) {
    commentInput.value = "";
  } else {
    toast.error(result.getError?.msg || "No se pudo enviar el comentario.");
  }
};

const openEditTask = () => {
  if (!currentTask.value) return;
  taskStore.assignFormFromTask(currentTask.value);
  showEditTaskModal.value = true;
};

const handleSaveTask = async () => {
  if (!currentTask.value) return;
  if (!taskStore.formData.title.trim()) {
    toast.error("El título es obligatorio.");
    return;
  }
  const nextDate = taskStore.formData.dueDate.trim();
  const prevDate = currentTask.value.dueDate?.slice(0, 10) || "";
  if (nextDate && nextDate !== prevDate && nextDate < todayIso.value) {
    toast.error("La fecha límite no puede ser anterior a hoy.");
    return;
  }
  const result = await taskStore.update(currentTask.value.id);
  if (result.isSuccess) {
    toast.success(result.getValue || "Tarea actualizada.");
    showEditTaskModal.value = false;
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar la tarea.");
  }
};

const openAssignees = async () => {
  if (!isManager.value) return;
  selectedToAdd.value = [];
  showAssigneesModal.value = true;
  await loadSpaceParticipants();
};

const toggleToAdd = (authId: number) => {
  const idx = selectedToAdd.value.indexOf(authId);
  if (idx >= 0) selectedToAdd.value.splice(idx, 1);
  else selectedToAdd.value.push(authId);
};

const handleAddAssignees = async () => {
  if (!isManager.value || !currentTask.value || !selectedToAdd.value.length) {
    return;
  }
  const result = await taskStore.addAssignees(
    currentTask.value.id,
    [...selectedToAdd.value],
  );
  if (result.isSuccess) {
    selectedToAdd.value = [];
  } else {
    toast.error(result.getError?.msg || "No se pudieron agregar asignados.");
  }
};

const handleRemoveAssignee = async (authId: number) => {
  if (!isManager.value || !currentTask.value) return;
  const result = await taskStore.removeAssignees(currentTask.value.id, [authId]);
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "No se pudo quitar al asignado.");
  }
};

onMounted(loadAll);
watch(taskId, loadAll);
watch(
  [spaceSlug, isManager],
  ([slug, manager]) => {
    if (slug && manager) {
      loadSpaceParticipants();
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
          <div v-if="currentTask" class="flex items-center gap-2">
            <span
              class="size-2.5 shrink-0 rounded-full"
              :style="{
                backgroundColor: currentTask.color?.startsWith('#')
                  ? currentTask.color
                  : '#191919',
              }"
            />
            <h1 class="truncate text-base font-semibold tracking-tight text-ink">
              {{ currentTask.title }}
            </h1>
          </div>
          <h1 v-else class="text-base font-semibold text-ink">
            {{ loading ? "Cargando tarea..." : "Tarea no encontrada" }}
          </h1>
        </div>
      </div>

      <div v-if="currentTask && isManager" class="flex items-center gap-2">
        <button
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs"
          @click="openAssignees"
        >
          <Users class="size-3.5" :stroke-width="1.75" />
          Asignados
        </button>
        <button
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs"
          @click="openEditTask"
        >
          <Pencil class="size-3.5" :stroke-width="1.75" />
          Editar tarea
        </button>
      </div>
    </div>

    <div
      v-if="showSkeleton && !currentTask"
      class="space-y-4 p-6"
    >
      <div class="h-24 animate-pulse rounded-2xl border border-border bg-canvas" />
      <div class="h-64 animate-pulse rounded-2xl border border-border bg-canvas" />
    </div>

    <div v-else-if="hasLoaded && !currentTask" class="px-6 py-16 text-center">
      <p class="text-sm font-semibold text-ink">
        No tienes acceso o la tarea no existe
      </p>
      <NuxtLink
        :to="`/spaces/${spaceSlug}/modules/${moduleSlug}`"
        class="ui-btn-primary mt-4 h-9 px-4 text-xs"
      >
        Volver al módulo
      </NuxtLink>
    </div>

    <div v-else-if="currentTask" class="grid grid-cols-1 gap-6 p-6 xl:grid-cols-12">
      <div class="space-y-5 xl:col-span-8">
        <div
          v-if="currentTask.description"
          class="rounded-2xl border border-border bg-canvas/50 p-4"
        >
          <p class="mb-1 text-2xs font-semibold text-ink-muted">
            Descripción de la tarea
          </p>
          <p class="whitespace-pre-line text-xs leading-relaxed text-ink-secondary">
            {{ currentTask.description }}
          </p>
        </div>

        <div
          v-if="currentTask.submissions.length > 1"
          class="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-canvas p-1.5"
        >
          <button
            v-for="(sub, idx) in currentTask.submissions"
            :key="sub.id"
            type="button"
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all"
            :class="
              activeSubmission?.id === sub.id
                ? 'border border-border bg-surface text-ink shadow-ui-xs'
                : 'border border-transparent text-ink-secondary hover:text-ink'
            "
            @click="selectSubmission(sub.id)"
          >
            <span
              class="size-2 rounded-full"
              :class="SUBMISSION_STATUS_DOT[sub.statusId] || 'bg-ink-muted'"
            />
            <span>{{ getSubmissionTabLabel(sub, idx) }}</span>
          </button>
        </div>

        <div
          v-if="activeSubmission"
          class="space-y-4 rounded-2xl border border-border bg-surface p-5"
        >
          <div
            class="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4"
          >
            <div>
              <h2 class="text-sm font-semibold text-ink">
                Entregable (Markdown)
              </h2>
              <p class="mt-0.5 text-2xs text-ink-muted">
                {{
                  currentTask.executionModeId === 2
                    ? `Equipo (${activeSubmission.memberIds.length} integrantes)`
                    : getMemberNameByAuthId(activeSubmission.assigneeId)
                }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <div class="w-48">
                <AtomsDynamicDropdown
                  :model-value="activeSubmission.statusId"
                  :options="statusDropdownOptions"
                  :disabled="!canChangeStatus || loading"
                  @change="handleStatusChange"
                />
              </div>

              <template v-if="isEditingContent">
                <button
                  type="button"
                  class="ui-btn-secondary h-9 px-3 text-xs"
                  @click="isEditingContent = false"
                >
                  <X class="size-3.5" :stroke-width="1.75" />
                  Cancelar
                </button>
                <button
                  type="button"
                  :disabled="loading"
                  class="ui-btn-primary h-9 px-3.5 text-xs disabled:opacity-60"
                  @click="saveContent"
                >
                  <Save class="size-3.5" :stroke-width="1.75" />
                  {{ loading ? "Guardando..." : "Guardar" }}
                </button>
              </template>
              <button
                v-else-if="canEditContent"
                type="button"
                class="ui-btn-secondary h-9 px-3.5 text-xs"
                @click="startEditContent"
              >
                <Pencil class="size-3.5" :stroke-width="1.75" />
                Editar entregable
              </button>
            </div>
          </div>

          <div
            v-if="isCancelled"
            class="flex items-start gap-2.5 rounded-2xl border border-tag-red-border bg-tag-red-bg p-3.5 text-xs text-tag-red-fg"
          >
            <Lock class="mt-0.5 size-4 shrink-0" :stroke-width="1.75" />
            <div>
              <p class="font-semibold">Entrega cancelada</p>
              <p class="mt-0.5 opacity-90">
                La edición de contenido está bloqueada.
                {{
                  isManager
                    ? "Como encargado, puedes reactivarla cambiando su estado arriba."
                    : "Un encargado debe reactivarla para poder editar nuevamente."
                }}
              </p>
            </div>
          </div>

          <WorkspaceMarkdownEditor
            v-if="isEditingContent"
            v-model="draftContent"
            min-height="340px"
          />

          <div
            v-else
            class="min-h-[220px] rounded-2xl border border-border-subtle bg-canvas/40 p-5"
          >
            <WorkspaceMarkdownViewer
              :content="activeSubmission.content"
              empty-text="Aún no hay contenido en esta entrega."
            />
          </div>
        </div>

        <div
          v-if="activeSubmission"
          class="rounded-2xl border border-border bg-surface"
        >
          <div
            class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5"
          >
            <h2 class="flex items-center gap-2 text-xs font-semibold text-ink">
              <MessageSquare class="size-3.5 text-ink-muted" :stroke-width="1.75" />
              Comentarios de revisión ({{ commentsList.length }})
            </h2>
          </div>

          <div class="space-y-3 p-5">
            <div
              v-if="!commentsList.length"
              class="rounded-xl border border-dashed border-border py-6 text-center text-xs text-ink-muted"
            >
              Aún no hay comentarios en esta entrega.
            </div>

            <div v-else class="space-y-2.5">
              <div
                v-for="comment in commentsList"
                :key="comment.id"
                class="rounded-2xl border border-border bg-canvas p-3.5"
              >
                <div class="mb-1.5 flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-ink">
                    {{ comment.authorName || `Encargado #${comment.authorId}` }}
                  </span>
                  <span class="text-[10px] tabular-nums text-ink-muted">
                    {{ formatDateTime(comment.createdAt) }}
                  </span>
                </div>
                <p class="whitespace-pre-line text-xs leading-relaxed text-ink-secondary">
                  {{ comment.content }}
                </p>
              </div>
            </div>

            <form
              v-if="isManager"
              class="flex items-end gap-2 pt-2"
              @submit.prevent="handleSendComment"
            >
              <textarea
                v-model="commentInput"
                rows="2"
                placeholder="Escribe feedback de revisión para esta entrega..."
                class="flex-1 resize-none rounded-textarea border border-border bg-canvas px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <button
                type="submit"
                :disabled="!commentInput.trim() || loading"
                class="ui-btn-primary size-10 shrink-0 p-0 disabled:opacity-40"
                title="Enviar comentario"
              >
                <Send class="size-4" :stroke-width="1.75" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <div class="space-y-4 xl:col-span-4">
        <div class="space-y-3 rounded-2xl border border-border bg-canvas p-5 text-xs">
          <h2 class="font-semibold text-ink">Detalles de la tarea</h2>

          <div class="flex items-center justify-between">
            <span class="text-ink-muted">Modo</span>
            <span class="font-medium text-ink">
              {{
                currentTask.executionModeId === 2
                  ? "Colaborativa"
                  : "Individual"
              }}
            </span>
          </div>

          <div class="flex items-center justify-between">
            <span class="text-ink-muted">Revisión</span>
            <span class="font-medium text-ink">
              {{ currentTask.requiresReview ? "Obligatoria" : "Personal / libre" }}
            </span>
          </div>

          <div class="flex items-center justify-between">
            <span class="flex items-center gap-1.5 text-ink-muted">
              <Calendar class="size-3.5" :stroke-width="1.75" />
              Fecha límite
            </span>
            <span class="font-medium tabular-nums text-ink">
              {{ currentTask.dueDate || "Sin fecha" }}
            </span>
          </div>

          <div
            v-if="activeSubmission"
            class="space-y-2.5 border-t border-border-subtle pt-3"
          >
            <div class="flex items-center justify-between">
              <span class="text-ink-muted">Enviada</span>
              <span class="tabular-nums text-ink-secondary">
                {{ formatDateTime(activeSubmission.submittedAt) }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-ink-muted">Revisada</span>
              <span class="tabular-nums text-ink-secondary">
                {{ formatDateTime(activeSubmission.reviewedAt) }}
              </span>
            </div>
          </div>

          <div class="space-y-2 border-t border-border-subtle pt-3">
            <div class="flex items-center justify-between gap-2">
              <span class="block text-2xs font-semibold text-ink-muted">
                Integrantes asignados ({{ currentAssignedAuthIds.length }})
              </span>
              <button
                v-if="isManager"
                type="button"
                class="inline-flex items-center gap-1 text-2xs font-semibold text-ink-secondary transition-colors hover:text-ink"
                @click="openAssignees"
              >
                <UserPlus class="size-3" :stroke-width="1.75" />
                Gestionar
              </button>
            </div>
            <p
              v-if="!currentAssignedAuthIds.length"
              class="text-2xs text-ink-muted"
            >
              Sin integrantes asignados.
            </p>
            <div v-else class="flex flex-wrap gap-1.5">
              <span
                v-for="uid in currentAssignedAuthIds"
                :key="uid"
                class="inline-flex items-center rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-ink"
              >
                {{ getMemberNameByAuthId(uid) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <MoleculesBaseModal
      :hidden="showEditTaskModal"
      title="Editar tarea"
      :confirm-label="loading ? 'Guardando...' : 'Guardar cambios'"
      :disabled="loading"
      width="440px"
      @cancel="showEditTaskModal = false"
      @confirm="handleSaveTask"
    >
      <form class="space-y-3.5" @submit.prevent="handleSaveTask">
        <MoleculesInputField
          id="edit-task-title"
          v-model="taskStore.formData.title"
          label="Título"
          required
          type="text"
        />

        <div>
          <label
            for="edit-task-desc"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Descripción corta
          </label>
          <textarea
            id="edit-task-desc"
            v-model="taskStore.formData.description"
            rows="3"
            class="w-full resize-none rounded-textarea border border-border bg-surface p-3.5 text-xs text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div>
          <label class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary">
            Fecha límite
          </label>
          <input
            v-model="taskStore.formData.dueDate"
            type="date"
            :min="editMinDate"
            class="ui-input-pill bg-surface tabular-nums"
          />
        </div>

        <label class="flex cursor-pointer items-center gap-2 text-xs text-ink">
          <input
            v-model="taskStore.formData.requiresReview"
            type="checkbox"
            class="size-4 rounded border-border accent-primary"
          />
          <span>Requiere revisión obligatoria</span>
        </label>

        <div class="flex flex-wrap gap-1.5 pt-1">
          <button
            v-for="hex in COLOR_SWATCHES"
            :key="hex"
            type="button"
            class="flex size-7 items-center justify-center rounded-full border"
            :class="
              taskStore.formData.color === hex
                ? 'border-ink ring-2 ring-ink/20'
                : 'border-border bg-canvas'
            "
            @click="taskStore.formData.color = hex"
          >
            <span class="size-3 rounded-full" :style="{ backgroundColor: hex }" />
          </button>
        </div>
      </form>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="showAssigneesModal"
      title="Gestionar asignados"
      hide-footer
      width="440px"
      @cancel="showAssigneesModal = false"
    >
      <div class="space-y-4">
        <div class="space-y-2">
          <p class="text-xs font-semibold text-ink">
            Asignados actuales ({{ currentAssignedAuthIds.length }})
          </p>
          <div
            v-if="!currentAssignedAuthIds.length"
            class="rounded-xl border border-dashed border-border py-4 text-center text-xs text-ink-muted"
          >
            Sin asignados activos.
          </div>
          <div v-else class="space-y-1.5">
            <div
              v-for="uid in currentAssignedAuthIds"
              :key="uid"
              class="flex items-center justify-between rounded-full border border-border bg-canvas px-3.5 py-2 text-xs"
            >
              <span class="font-medium text-ink">
                {{ getMemberNameByAuthId(uid) }}
              </span>
              <button
                type="button"
                :disabled="loading"
                class="inline-flex items-center gap-1 text-2xs font-semibold text-tag-red-fg hover:underline disabled:opacity-50"
                @click="handleRemoveAssignee(uid)"
              >
                <UserMinus class="size-3" :stroke-width="1.75" />
                {{
                  currentTask?.executionModeId === 1 ? "Cancelar" : "Quitar"
                }}
              </button>
            </div>
          </div>
        </div>

        <div class="space-y-2 border-t border-border-subtle pt-4">
          <p class="text-xs font-semibold text-ink">Agregar miembros</p>
          <div
            v-if="loadingMembers"
            class="text-xs text-ink-muted"
          >
            Cargando miembros activos...
          </div>
          <div
            v-else-if="!addableMembers.length"
            class="text-xs text-ink-muted"
          >
            Todos los miembros activos ya están asignados.
          </div>
          <template v-else>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="member in addableMembers"
                :key="member.authId"
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                :class="
                  selectedToAdd.includes(member.authId)
                    ? 'border-ink bg-primary text-primary-fg'
                    : 'border-border bg-canvas text-ink-secondary hover:text-ink'
                "
                @click="toggleToAdd(member.authId)"
              >
                <Check
                  v-if="selectedToAdd.includes(member.authId)"
                  class="size-3"
                  :stroke-width="2"
                />
                <span>
                  {{
                    member.authId === currentAuthId
                      ? `${member.name} (Tú)`
                      : member.name
                  }}
                </span>
              </button>
            </div>
            <button
              type="button"
              :disabled="!selectedToAdd.length || loading"
              class="ui-btn-primary mt-2 h-9 w-full text-xs disabled:opacity-40"
              @click="handleAddAssignees"
            >
              <UserPlus class="size-3.5" :stroke-width="1.75" />
              Agregar seleccionados
            </button>
          </template>
        </div>

        <p
          v-if="currentTask?.executionModeId === 1"
          class="flex items-start gap-1.5 text-[11px] text-ink-muted"
        >
          <AlertTriangle class="mt-0.5 size-3.5 shrink-0" :stroke-width="1.75" />
          En modo individual, cancelar conserva historial y comentarios; volver a agregar reactiva la entrega en Pendiente.
        </p>
        <p
          v-else-if="currentTask?.executionModeId === 2"
          class="flex items-start gap-1.5 text-[11px] text-ink-muted"
        >
          <Users class="mt-0.5 size-3.5 shrink-0" :stroke-width="1.75" />
          En modo colaborativo, todos los integrantes trabajan sobre la misma entrega grupal.
        </p>
      </div>
    </MoleculesBaseModal>
  </section>
</template>
