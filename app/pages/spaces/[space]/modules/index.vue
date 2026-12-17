<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <h1 class="text-base font-semibold tracking-tight text-ink">
        Módulos · {{ activeSpaceName }}
      </h1>

      <div class="flex flex-wrap items-center gap-2.5">
        <div v-if="statusFilterOptions.length" class="w-44">
          <AtomsDynamicDropdown
            :model-value="sectionStore.stateFilter"
            :options="statusFilterOptions"
            default-label="Todos los estados"
            @change="handleStatusFilterChange"
          />
        </div>

        <button
          v-if="isOwner"
          type="button"
          class="ui-btn-primary h-9 px-4 text-xs"
          @click="openCreateModal"
        >
          <Plus class="size-3.5" :stroke-width="2" />
          Nuevo módulo
        </button>
      </div>
    </div>

    <div class="p-6">
      <div
        v-if="showSkeleton && !sectionsList.length"
        class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        <div
          v-for="n in 3"
          :key="n"
          class="h-44 animate-pulse rounded-2xl border border-border bg-canvas p-5"
        />
      </div>

      <div
        v-else-if="hasLoaded && !filteredSections.length"
        class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border py-14 text-center"
      >
        <FolderKanban class="size-7 text-ink-muted" :stroke-width="1.5" />
        <p class="text-sm font-semibold text-ink">No hay módulos</p>
        <button
          v-if="isOwner"
          type="button"
          class="ui-btn-primary h-9 px-4 text-xs"
          @click="openCreateModal"
        >
          <Plus class="size-3.5" :stroke-width="2" />
          Crear módulo
        </button>
      </div>

      <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div
          v-for="section in filteredSections"
          :key="section.id"
          role="button"
          tabindex="0"
          class="group flex cursor-pointer flex-col justify-between rounded-2xl border border-border bg-canvas p-5 transition-colors hover:border-ink-muted/40 hover:bg-surface"
          @click="enterModule(section)"
          @keydown.enter="enterModule(section)"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  class="size-2.5 shrink-0 rounded-full"
                  :style="{ backgroundColor: resolveColor(section.color) }"
                />
                <h2 class="truncate text-sm font-semibold text-ink">
                  {{ section.name }}
                </h2>
              </div>

              <div class="flex shrink-0 items-center gap-1">
                <button
                  v-if="isOwner"
                  type="button"
                  class="flex size-7 items-center justify-center rounded-full text-ink-muted opacity-0 transition-all hover:bg-surface-subtle hover:text-ink group-hover:opacity-100"
                  title="Editar módulo"
                  @click.stop="openEditModal(section)"
                >
                  <Pencil class="size-3.5" :stroke-width="1.75" />
                </button>
                <span class="text-2xs font-medium tabular-nums text-ink-muted">
                  {{ section.totalTasks }} tareas
                </span>
              </div>
            </div>

            <p
              class="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary"
            >
              {{ section.description || "Sin descripción" }}
            </p>

            <div class="mt-4 space-y-1.5">
              <div class="flex items-center justify-between text-2xs">
                <span class="text-ink-muted">Progreso</span>
                <span class="font-semibold tabular-nums text-ink">
                  {{ section.progress }}%
                </span>
              </div>
              <div
                class="h-1.5 w-full overflow-hidden rounded-full bg-border-subtle"
              >
                <div
                  class="h-full rounded-full bg-ink transition-all duration-300"
                  :style="{ width: `${section.progress}%` }"
                />
              </div>
            </div>
          </div>

          <div
            class="mt-5 flex items-center justify-between gap-2 border-t border-border-subtle pt-4"
            @click.stop
          >
            <div v-if="isOwner && selectableStatuses.length" class="w-36">
              <AtomsDynamicDropdown
                :model-value="section.statusId"
                :options="selectableStatuses"
                :disabled="loading"
                @change="handleInlineStatusChange(section, $event)"
              />
            </div>
            <span
              v-else-if="getSectionStatusLabel(section.statusId)"
              class="inline-flex h-7 items-center rounded-full border border-border bg-surface px-2.5 text-2xs font-medium text-ink-secondary"
            >
              {{ getSectionStatusLabel(section.statusId) }}
            </span>
            <span v-else />

            <button
              type="button"
              class="inline-flex items-center gap-1 text-2xs font-semibold text-ink-secondary transition-colors hover:text-ink"
              @click="enterModule(section)"
            >
              Abrir
              <ArrowRight class="size-3" :stroke-width="1.75" />
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="sectionStore.paginated.totalPages > 1"
        class="mt-6 flex items-center justify-center gap-2"
      >
        <button
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs disabled:opacity-40"
          :disabled="sectionStore.paginated.page <= 1 || loading"
          @click="changePage(sectionStore.paginated.page - 1)"
        >
          Anterior
        </button>
        <span class="px-2 text-xs tabular-nums text-ink-secondary">
          {{ sectionStore.paginated.page }} /
          {{ sectionStore.paginated.totalPages }}
        </span>
        <button
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs disabled:opacity-40"
          :disabled="
            sectionStore.paginated.page >= sectionStore.paginated.totalPages ||
            loading
          "
          @click="changePage(sectionStore.paginated.page + 1)"
        >
          Siguiente
        </button>
      </div>
    </div>

    <MoleculesBaseModal
      :hidden="showModal"
      :title="editingId ? 'Editar módulo' : 'Nuevo módulo'"
      :confirm-label="
        loading
          ? 'Guardando...'
          : editingId
            ? 'Guardar cambios'
            : 'Crear módulo'
      "
      :disabled="loading"
      width="440px"
      @cancel="closeModal"
      @confirm="handleSubmit"
    >
      <form class="space-y-3.5" @submit.prevent="handleSubmit">
        <MoleculesInputField
          id="section-name"
          v-model="sectionStore.formData.name"
          label="Nombre"
          required
          type="text"
          placeholder="Ej. Sprint 1, Autenticación..."
        />

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div v-if="!editingId">
            <label
              class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
            >
              Estado inicial
            </label>
            <AtomsDynamicDropdown
              v-model="sectionStore.formData.statusId"
              :options="selectableStatuses"
              default-label="Seleccionar estado..."
            />
          </div>

          <MoleculesInputField
            id="section-position"
            v-model.number="sectionStore.formData.position"
            label="Posición"
            required
            type="number"
            min="1"
            placeholder="1"
          />
        </div>

        <div class="space-y-1.5">
          <span class="block px-1 text-xs font-medium text-ink-secondary">
            Color
          </span>
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="hex in COLOR_SWATCHES"
              :key="hex"
              type="button"
              class="flex size-7 items-center justify-center rounded-full border transition-transform hover:scale-105"
              :class="
                sectionStore.formData.color === hex
                  ? 'border-ink ring-2 ring-ink/20'
                  : 'border-border bg-canvas'
              "
              @click="sectionStore.formData.color = hex"
            >
              <span
                class="size-3 rounded-full"
                :style="{ backgroundColor: hex }"
              />
            </button>

            <label
              class="flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border bg-canvas"
              title="Color personalizado"
            >
              <input
                v-model="sectionStore.formData.color"
                type="color"
                class="size-8 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
          </div>
        </div>

        <div>
          <label
            for="section-description"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Descripción
          </label>
          <textarea
            id="section-description"
            v-model="sectionStore.formData.description"
            rows="3"
            required
            placeholder="Describe el objetivo de este módulo..."
            class="w-full resize-none rounded-textarea border border-border bg-surface p-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </form>
    </MoleculesBaseModal>
  </section>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowRight, FolderKanban, Pencil, Plus } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const toast = useToast();
const workspaceStore = useWorkspaceStore();
const spaceStore = useSpaceStore();
const sectionStore = useSectionStore();
const { currentSpace, isOwner } = storeToRefs(spaceStore);
const { sectionsList, statuses, loading } = storeToRefs(sectionStore);

const showModal = ref(false);
const editingId = ref<number | null>(null);
const hasLoaded = ref(false);
const showSkeleton = useDelayedLoading(loading);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const basePath = computed(() => `/spaces/${spaceSlug.value}`);

const activeSpaceName = computed(
  () =>
    currentSpace.value?.name ||
    spaceStore.formData.name ||
    workspaceStore.activeSpace.name,
);

const statusFilterOptions = computed<BaseDropdownOption[]>(() =>
  statuses.value.map((opt) =>
    opt.id === 0 ? { id: 0, label: "Todos los estados" } : opt,
  ),
);

const selectableStatuses = computed<BaseDropdownOption[]>(() =>
  statuses.value.filter((opt) => opt.id > 0),
);

const filteredSections = computed(() => {
  const q = workspaceStore.globalSearch.trim().toLowerCase();
  if (!q) return sectionsList.value;
  return sectionsList.value.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q),
  );
});

const resolveColor = (color: string) => {
  if (!color) return "#191919";
  if (color.startsWith("#")) return color;
  return NAMED_COLORS[color.toLowerCase()] || "#191919";
};

const getSectionStatusLabel = (statusId: number) => {
  return selectableStatuses.value.find((opt) => opt.id === statusId)?.label ?? "";
};

const loadData = async () => {
  if (!spaceSlug.value) return;
  await Promise.allSettled([
    sectionStore.getSectionStatuses(),
    sectionStore.getSectionsBySpace(spaceSlug.value),
  ]);
  hasLoaded.value = true;
};

const handleStatusFilterChange = async (value: string | number) => {
  sectionStore.stateFilter = Number(value);
  sectionStore.paginated.page = 1;
  await sectionStore.getSectionsBySpace(spaceSlug.value);
};

const openCreateModal = () => {
  editingId.value = null;
  sectionStore.resetFormData();
  sectionStore.formData.position = sectionsList.value.length + 1;
  const defaultStatus = selectableStatuses.value[0]?.id ?? 1;
  sectionStore.formData.statusId = defaultStatus;
  showModal.value = true;
};

const openEditModal = async (section: Section) => {
  editingId.value = section.id;
  sectionStore.assignFormFromSection(section);
  showModal.value = true;
  const result = await sectionStore.getSectionById(section.id);
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "No se pudo cargar la sección.");
  }
};

const closeModal = () => {
  showModal.value = false;
  editingId.value = null;
  sectionStore.resetFormData();
};

const handleSubmit = async () => {
  if (!sectionStore.formData.name.trim()) {
    toast.error("El nombre del módulo es obligatorio.");
    return;
  }

  if (!editingId.value) {
    if (!sectionStore.formData.description.trim()) {
      toast.error("La descripción del módulo es obligatoria.");
      return;
    }
    if (!sectionStore.formData.statusId) {
      toast.error("Selecciona un estado inicial.");
      return;
    }
    if (Number(sectionStore.formData.position) < 1) {
      toast.error("La posición debe ser mayor o igual a 1.");
      return;
    }
  }

  const result = editingId.value
    ? await sectionStore.update(editingId.value, spaceSlug.value)
    : await sectionStore.create(spaceSlug.value);

  if (result.isSuccess) {
    toast.success(
      result.getValue ||
        (editingId.value
          ? "Módulo actualizado correctamente."
          : "Módulo creado correctamente."),
    );
    closeModal();
  } else {
    toast.error(result.getError?.msg || "No se pudo guardar el módulo.");
  }
};

const handleInlineStatusChange = async (
  section: Section,
  value: string | number,
) => {
  const newStatusId = Number(value);
  if (!newStatusId || newStatusId === section.statusId) return;

  const result = await sectionStore.updateStatus(
    section.id,
    newStatusId,
    spaceSlug.value,
  );
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "No se pudo cambiar el estado.");
  }
};

const changePage = async (page: number) => {
  sectionStore.paginated.page = page;
  await sectionStore.getSectionsBySpace(spaceSlug.value);
};

const enterModule = (section: Section) => {
  navigateTo(`${basePath.value}/modules/${section.slug}`);
};

onMounted(loadData);
watch(spaceSlug, () => {
  sectionStore.paginated.page = 1;
  sectionStore.stateFilter = 0;
  loadData();
});
</script>
