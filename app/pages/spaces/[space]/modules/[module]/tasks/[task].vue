<script setup lang="ts">
import { useToast } from "vue-toastification";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  MessageSquare,
  Pencil,
  RotateCcw,
  Save,
  Send,
  X,
} from "lucide-vue-next";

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

const taskId = computed(() =>
  typeof route.params.task === "string" ? route.params.task : "",
);

const task = computed(
  () => workspaceStore.tasks.find((t) => t.id === taskId.value) ?? null,
);

const moduleName = computed(
  () =>
    currentSection.value?.name ||
    workspaceStore.getModuleById(task.value?.moduleId || moduleSlug.value)?.name ||
    "Módulo",
);

const isEditing = ref(false);
const draftTitle = ref("");
const draftContent = ref("");
const feedbackMessage = ref("");
const selectedDecision = ref<ReviewDecision>("comment");

const statusOptions = computed<DropdownOption[]>(() =>
  (Object.keys(TASK_STATUS_META) as TaskStatus[]).map((key) => ({
    id: key,
    label: TASK_STATUS_META[key].label,
    dotClass: TAG_STYLES[TASK_STATUS_META[key].color].dot,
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

const startEditing = () => {
  if (!task.value) return;
  draftTitle.value = task.value.title;
  draftContent.value = task.value.description;
  isEditing.value = true;
};

const cancelEditing = () => {
  isEditing.value = false;
};

const saveEditing = () => {
  if (!task.value) return;
  if (!draftTitle.value.trim()) {
    toast.error("El título no puede estar vacío.");
    return;
  }
  workspaceStore.updateTaskContent(task.value.id, {
    title: draftTitle.value,
    description: draftContent.value,
  });
  isEditing.value = false;
  toast.success("Contenido actualizado.");
};

const handleStatusChange = (value: string | number) => {
  if (!task.value) return;
  workspaceStore.updateTaskStatus(task.value.id, String(value) as TaskStatus);
};

const handleAssigneeChange = (value: string | number) => {
  if (!task.value) return;
  workspaceStore.updateTaskAssignee(task.value.id, String(value));
};

const submitFeedback = () => {
  if (!task.value || !feedbackMessage.value.trim()) return;
  workspaceStore.addTaskReviewFeedback(task.value.id, {
    decision: selectedDecision.value,
    message: feedbackMessage.value,
  });
  feedbackMessage.value = "";
  selectedDecision.value = "comment";
  toast.success("Feedback publicado.");
};

const quickReview = (decision: ReviewDecision) => {
  if (!task.value) return;
  const fallback =
    decision === "approved"
      ? "Revisión completada. La tarea queda aprobada."
      : "Se requieren ajustes antes de aprobar.";
  workspaceStore.addTaskReviewFeedback(task.value.id, {
    decision,
    message: feedbackMessage.value.trim() || fallback,
  });
  feedbackMessage.value = "";
  selectedDecision.value = "comment";
  toast.success(
    decision === "approved" ? "Tarea aprobada." : "Cambios solicitados.",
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
          <div v-if="task" class="flex items-center gap-2">
            <span
              class="size-2.5 shrink-0 rounded-full"
              :class="TAG_STYLES[task.color].dot"
            />
            <h1 class="truncate text-base font-semibold tracking-tight text-ink">
              {{ task.title }}
            </h1>
          </div>
          <h1 v-else class="text-base font-semibold text-ink">
            Tarea no encontrada
          </h1>
        </div>
      </div>

      <div v-if="task" class="flex items-center gap-2">
        <template v-if="isEditing">
          <button
            type="button"
            class="ui-btn-secondary h-8 px-3.5 text-xs"
            @click="cancelEditing"
          >
            <X class="size-3.5" :stroke-width="1.75" />
            Cancelar
          </button>
          <button
            type="button"
            class="ui-btn-primary h-8 px-4 text-xs"
            @click="saveEditing"
          >
            <Save class="size-3.5" :stroke-width="1.75" />
            Guardar
          </button>
        </template>
        <button
          v-else
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs"
          @click="startEditing"
        >
          <Pencil class="size-3.5" :stroke-width="1.75" />
          Editar Markdown
        </button>
      </div>
    </div>

    <div v-if="!task" class="px-6 py-16 text-center">
      <p class="text-sm font-semibold text-ink">No encontramos esta tarea</p>
      <NuxtLink
        :to="`/spaces/${spaceSlug}/modules/${moduleSlug}`"
        class="ui-btn-primary mt-4 h-9 px-4 text-xs"
      >
        Volver al módulo
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 gap-6 p-6 xl:grid-cols-12">
      <div class="space-y-6 xl:col-span-8">
        <div v-if="isEditing" class="space-y-4">
          <input
            v-model="draftTitle"
            type="text"
            class="ui-input-pill h-11 bg-surface text-sm font-semibold"
            placeholder="Título de la tarea"
          />
          <WorkspaceMarkdownEditor v-model="draftContent" min-height="360px" />
        </div>

        <div
          v-else
          class="min-h-[260px] rounded-2xl border border-border bg-canvas/40 p-6"
        >
          <WorkspaceMarkdownViewer
            :content="task.description"
            empty-text="Esta tarea aún no tiene documentación en Markdown. Haz clic en Editar Markdown para comenzar."
          />
        </div>

        <div class="rounded-2xl border border-border bg-surface">
          <div
            class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-5 py-3.5"
          >
            <h2 class="flex items-center gap-2 text-xs font-semibold text-ink">
              <MessageSquare class="size-3.5 text-ink-muted" :stroke-width="1.75" />
              Revisión y Feedback ({{ task.feedbacks.length }})
            </h2>

            <div class="flex items-center gap-2">
              <button
                type="button"
                class="ui-btn-secondary h-7 px-3 text-2xs font-semibold"
                @click="quickReview('approved')"
              >
                <CheckCircle2 class="size-3 text-tag-emerald-fg" :stroke-width="2" />
                Aprobar
              </button>
              <button
                type="button"
                class="ui-btn-secondary h-7 px-3 text-2xs font-semibold"
                @click="quickReview('changes_requested')"
              >
                <RotateCcw class="size-3 text-tag-orange-fg" :stroke-width="2" />
                Pedir cambios
              </button>
            </div>
          </div>

          <div class="space-y-3 p-5">
            <div
              v-if="!task.feedbacks.length"
              class="rounded-xl border border-dashed border-border py-6 text-center text-xs text-ink-muted"
            >
              Aún no hay comentarios de revisión en esta tarea.
            </div>

            <div v-else class="space-y-2.5">
              <div
                v-for="fb in task.feedbacks"
                :key="fb.id"
                class="rounded-2xl border border-border bg-canvas p-3.5"
              >
                <div class="mb-2 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <WorkspaceMemberAvatar
                      :initials="fb.authorInitials"
                      :color="fb.authorColor"
                      size="xs"
                    />
                    <span class="text-xs font-semibold text-ink">
                      {{ fb.authorName }}
                    </span>
                    <span
                      class="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] font-medium text-ink-secondary"
                    >
                      {{ REVIEW_DECISION_META[fb.decision].label }}
                    </span>
                  </div>
                  <span class="text-[10px] tabular-nums text-ink-muted">
                    {{ fb.createdAt }}
                  </span>
                </div>
                <p class="text-xs leading-relaxed text-ink-secondary">
                  {{ fb.message }}
                </p>
              </div>
            </div>

            <form class="flex items-end gap-2 pt-2" @submit.prevent="submitFeedback">
              <textarea
                v-model="feedbackMessage"
                rows="2"
                placeholder="Escribe feedback o comentarios..."
                class="flex-1 resize-none rounded-textarea border border-border bg-canvas px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <button
                type="submit"
                :disabled="!feedbackMessage.trim()"
                class="ui-btn-primary size-10 shrink-0 p-0 disabled:opacity-40"
                title="Enviar feedback"
              >
                <Send class="size-4" :stroke-width="1.75" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <div class="space-y-4 xl:col-span-4">
        <div class="space-y-4 rounded-2xl border border-border bg-canvas p-5">
          <h2 class="text-xs font-semibold text-ink">Detalles</h2>

          <div>
            <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
              Estado
            </label>
            <AtomsDynamicDropdown
              :model-value="task.status"
              :options="statusOptions"
              @change="handleStatusChange"
            />
          </div>

          <div>
            <label class="mb-1.5 block px-1 text-2xs font-medium text-ink-muted">
              Asignado a
            </label>
            <AtomsDynamicDropdown
              :model-value="task.assigneeId"
              :options="memberOptions"
              @change="handleAssigneeChange"
            />
          </div>

          <div class="space-y-2.5 border-t border-border-subtle pt-4 text-xs">
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 text-ink-muted">
                <FolderKanban class="size-3.5" :stroke-width="1.75" />
                Módulo
              </span>
              <NuxtLink
                :to="`/spaces/${spaceSlug}/modules/${moduleSlug}`"
                class="font-medium text-ink hover:underline"
              >
                {{ moduleName }}
              </NuxtLink>
            </div>

            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 text-ink-muted">
                <Calendar class="size-3.5" :stroke-width="1.75" />
                Fecha
              </span>
              <span class="font-medium tabular-nums text-ink">
                {{ task.dueDate }}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 text-ink-muted">
                <Clock class="size-3.5" :stroke-width="1.75" />
                Horario
              </span>
              <span class="font-medium tabular-nums text-ink">
                {{ task.startTime }} – {{ task.endTime }}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-ink-muted">Prioridad</span>
              <span
                class="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink"
              >
                {{ TASK_PRIORITY_META[task.priority].label }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
