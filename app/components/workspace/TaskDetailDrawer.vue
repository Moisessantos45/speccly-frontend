<script setup lang="ts">
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  FolderKanban,
  MapPin,
  MessageSquarePlus,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from "lucide-vue-next";

const store = useWorkspaceStore();

const feedbackMessage = ref("");
const selectedDecision = ref<ReviewDecision>("comment");

const task = computed(() => store.selectedTask);

const taskModule = computed(() =>
  task.value ? store.getModuleById(task.value.moduleId) : undefined
);

const taskAssignee = computed(() =>
  task.value ? store.getMemberById(task.value.assigneeId) : undefined
);

watch(
  () => store.selectedTaskId,
  () => {
    feedbackMessage.value = "";
    selectedDecision.value = "comment";
  }
);

function submitFeedback() {
  if (!task.value || !feedbackMessage.value.trim()) return;
  store.addTaskReviewFeedback(task.value.id, {
    decision: selectedDecision.value,
    message: feedbackMessage.value,
  });
  feedbackMessage.value = "";
  selectedDecision.value = "comment";
}

function quickReview(decision: ReviewDecision) {
  selectedDecision.value = decision;
  if (!feedbackMessage.value.trim() && task.value) {
    const fallback =
      decision === "approved"
        ? "Revisión completada. La tarea cumple con los requisitos y queda aprobada."
        : decision === "changes_requested"
          ? "Por favor revisa los detalles señalados y actualiza la entrega."
          : "Tarea tomada para revisión.";
    store.addTaskReviewFeedback(task.value.id, {
      decision,
      message: fallback,
    });
  }
}

function onStatusChange(event: Event) {
  if (!task.value) return;
  const val = (event.target as HTMLSelectElement).value as TaskStatus;
  store.updateTaskStatus(task.value.id, val);
}

function onAssigneeChange(event: Event) {
  if (!task.value) return;
  const val = (event.target as HTMLSelectElement).value;
  store.updateTaskAssignee(task.value.id, val);
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="task"
        class="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
        @click.self="store.closeTaskDetail()"
      >
        <aside
          class="flex h-full w-full max-w-[460px] flex-col border-l border-border bg-surface shadow-ui-modal"
          role="dialog"
          aria-modal="true"
        >
          <div class="flex items-start justify-between gap-3 border-b border-border px-6 py-4">
            <div class="min-w-0 space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  v-if="taskModule"
                  class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-2xs font-semibold"
                  :class="TAG_STYLES[taskModule.color].card"
                >
                  <span class="size-1.5 rounded-full" :class="TAG_STYLES[taskModule.color].dot" />
                  {{ taskModule.name }}
                </span>
                <span
                  class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-semibold"
                  :class="TAG_STYLES[TASK_PRIORITY_META[task.priority].color].card"
                >
                  Prioridad {{ TASK_PRIORITY_META[task.priority].label }}
                </span>
              </div>
              <h2 class="text-base font-semibold leading-snug text-ink">
                {{ task.title }}
              </h2>
            </div>

            <button
              type="button"
              class="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-canvas text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
              @click="store.closeTaskDetail()"
            >
              <X class="size-4" :stroke-width="1.75" />
            </button>
          </div>

          <div class="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="space-y-1.5">
                <label class="block text-2xs font-medium text-ink-muted">
                  Estado de la tarea
                </label>
                <div class="relative">
                  <select
                    :value="task.status"
                    class="ui-input-pill h-9 appearance-none pr-8 font-medium"
                    @change="onStatusChange"
                  >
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
                    class="pointer-events-none absolute right-3 top-2.5 size-4 text-ink-muted"
                    :stroke-width="1.75"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label class="block text-2xs font-medium text-ink-muted">
                  Colaborador asignado
                </label>
                <div class="relative">
                  <select
                    :value="task.assigneeId"
                    :disabled="!store.isCurrentUserAdmin"
                    class="ui-input-pill h-9 appearance-none pr-8 font-medium disabled:opacity-60"
                    @change="onAssigneeChange"
                  >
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
                    class="pointer-events-none absolute right-3 top-2.5 size-4 text-ink-muted"
                    :stroke-width="1.75"
                  />
                </div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2 rounded-2xl border border-border bg-canvas p-3.5 text-xs">
              <div class="flex items-center gap-1.5 text-ink-secondary">
                <Calendar class="size-3.5 text-ink-muted" :stroke-width="1.75" />
                <span class="tabular-nums font-medium text-ink">{{ task.dueDate }}</span>
              </div>
              <span class="text-border">•</span>
              <div class="flex items-center gap-1.5 text-ink-secondary">
                <Clock class="size-3.5 text-ink-muted" :stroke-width="1.75" />
                <span class="tabular-nums font-medium text-ink">
                  {{ task.startTime }} – {{ task.endTime }}
                </span>
              </div>
              <template v-if="task.location">
                <span class="text-border">•</span>
                <div class="flex items-center gap-1.5 text-ink-secondary">
                  <MapPin class="size-3.5 text-ink-muted" :stroke-width="1.75" />
                  <span>{{ task.location }}</span>
                </div>
              </template>
              <template v-if="taskAssignee">
                <div class="mt-1 flex w-full items-center gap-2 border-t border-border-subtle pt-2.5">
                  <WorkspaceMemberAvatar
                    :initials="taskAssignee.initials"
                    :color="taskAssignee.avatarColor"
                    size="xs"
                  />
                  <span class="text-2xs text-ink-secondary">
                    Responsable:
                    <strong class="font-semibold text-ink">{{ taskAssignee.name }}</strong>
                    ({{ taskAssignee.email }})
                  </span>
                </div>
              </template>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <FolderKanban class="size-3.5 text-ink-muted" :stroke-width="1.75" />
                <span>Descripción & Alcance</span>
              </div>
              <p class="rounded-2xl border border-border-subtle bg-canvas/60 p-3.5 text-xs leading-relaxed text-ink-secondary">
                {{ task.description || "Sin descripción detallada todavía." }}
              </p>
            </div>

            <div
              v-if="store.isCurrentUserAdmin"
              class="space-y-2.5 rounded-2xl border border-border bg-canvas p-4"
            >
              <div class="flex items-center justify-between">
                <span class="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <ShieldCheck class="size-4 text-accent" :stroke-width="1.75" />
                  Revisión de Administrador
                </span>
                <span
                  class="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                  :class="TAG_STYLES[TASK_STATUS_META[task.status].color].card"
                >
                  {{ TASK_STATUS_META[task.status].label }}
                </span>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="flex h-9 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-colors"
                  :class="
                    selectedDecision === 'approved'
                      ? TAG_STYLES.emerald.card
                      : 'border-border bg-surface text-ink hover:bg-surface-subtle'
                  "
                  @click="quickReview('approved')"
                >
                  <CheckCircle2 class="size-3.5" :stroke-width="1.75" />
                  Aprobar tarea
                </button>
                <button
                  type="button"
                  class="flex h-9 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-colors"
                  :class="
                    selectedDecision === 'changes_requested'
                      ? TAG_STYLES.orange.card
                      : 'border-border bg-surface text-ink hover:bg-surface-subtle'
                  "
                  @click="quickReview('changes_requested')"
                >
                  <RotateCcw class="size-3.5" :stroke-width="1.75" />
                  Pedir cambios
                </button>
              </div>
            </div>

            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <MessageSquarePlus class="size-3.5 text-ink-muted" :stroke-width="1.75" />
                  Feedback y Revisiones ({{ task.feedbacks.length }})
                </h3>
              </div>

              <div
                v-if="!task.feedbacks.length"
                class="rounded-2xl border border-dashed border-border p-5 text-center text-xs text-ink-muted"
              >
                Aún no hay comentarios de revisión en esta tarea. Escribe tu feedback abajo.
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
                        v-if="fb.authorRole === 'admin'"
                        class="rounded-full bg-surface-subtle px-2 py-0.5 text-[10px] font-medium text-ink-secondary"
                      >
                        Admin
                      </span>
                    </div>
                    <span class="text-[10px] tabular-nums text-ink-muted">
                      {{ fb.createdAt }}
                    </span>
                  </div>

                  <div class="mb-1.5">
                    <span
                      class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                      :class="TAG_STYLES[REVIEW_DECISION_META[fb.decision].color].card"
                    >
                      {{ REVIEW_DECISION_META[fb.decision].label }}
                    </span>
                  </div>

                  <p class="text-xs leading-relaxed text-ink-secondary">
                    {{ fb.message }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form
            class="space-y-2.5 border-t border-border bg-canvas px-6 py-4"
            @submit.prevent="submitFeedback"
          >
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="(meta, key) in REVIEW_DECISION_META"
                :key="key"
                type="button"
                class="rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors"
                :class="
                  selectedDecision === key
                    ? TAG_STYLES[meta.color].card
                    : 'border-border bg-surface text-ink-secondary hover:text-ink'
                "
                @click="selectedDecision = key as ReviewDecision"
              >
                {{ meta.label }}
              </button>
            </div>

            <div class="flex items-end gap-2">
              <textarea
                v-model="feedbackMessage"
                rows="2"
                placeholder="Escribe feedback o observaciones para el colaborador..."
                class="flex-1 resize-none rounded-textarea border border-border bg-surface px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <button
                type="submit"
                :disabled="!feedbackMessage.trim()"
                class="ui-btn-primary size-10 shrink-0 p-0 disabled:opacity-40"
                title="Enviar feedback"
              >
                <Send class="size-4" :stroke-width="1.75" />
              </button>
            </div>
          </form>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>
