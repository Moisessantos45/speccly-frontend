<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-canvas/40 px-6 py-4"
    >
      <div class="flex min-w-0 items-center gap-3">
        <NuxtLink
          :to="`/spaces/${spaceSlug}/modules`"
          class="ui-btn-secondary size-8 shrink-0 p-0 text-ink-secondary hover:text-ink"
          title="Volver a Módulos"
        >
          <ArrowLeft class="size-4" :stroke-width="1.75" />
        </NuxtLink>

        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span
              class="size-2.5 shrink-0 rounded-full"
              :style="{ backgroundColor: resolvedColor }"
            />
            <h1
              class="truncate text-base font-semibold tracking-tight text-ink"
            >
              {{ currentSection?.name || "Módulo" }}
            </h1>
          </div>
          <p
            v-if="currentSection?.description"
            class="mt-0.5 truncate text-xs text-ink-secondary"
          >
            {{ currentSection.description }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div
          v-if="currentSection && isOwner && selectableStatuses.length"
          class="w-36"
        >
          <AtomsDynamicDropdown
            :model-value="currentSection.statusId"
            :options="selectableStatuses"
            :disabled="loading"
            @change="handleStatusChange"
          />
        </div>
        <span
          v-else-if="currentSection && currentStatusLabel"
          class="inline-flex h-8 items-center rounded-full border border-border bg-surface px-3 text-2xs font-medium text-ink-secondary"
        >
          {{ currentStatusLabel }}
        </span>

        <div v-if="currentSection" class="flex items-center gap-2">
          <div class="h-1.5 w-20 overflow-hidden rounded-full bg-border-subtle">
            <div
              class="h-full rounded-full bg-ink transition-all duration-300"
              :style="{ width: `${currentSection.progress}%` }"
            />
          </div>
          <span class="text-xs font-semibold tabular-nums text-ink">
            {{ currentSection.progress }}%
          </span>
        </div>

        <button
          v-if="currentSection && isOwner"
          type="button"
          class="ui-btn-secondary size-8 p-0 text-ink-secondary hover:text-ink"
          title="Editar módulo"
          @click="openEditModal"
        >
          <Pencil class="size-3.5" :stroke-width="1.75" />
        </button>
      </div>
    </div>

    <WorkspaceTasksView
      :space-slug="spaceSlug"
      :section-slug="moduleSlug"
      title="Tareas del módulo"
      embedded
    />

    <MoleculesBaseModal
      :hidden="showEditModal"
      title="Editar módulo"
      :confirm-label="loading ? 'Guardando...' : 'Guardar cambios'"
      :disabled="loading"
      width="440px"
      @cancel="showEditModal = false"
      @confirm="handleUpdateSection"
    >
      <form class="space-y-3.5" @submit.prevent="handleUpdateSection">
        <MoleculesInputField
          id="edit-section-name"
          v-model="sectionStore.formData.name"
          label="Nombre"
          required
          type="text"
        />

        <MoleculesInputField
          id="edit-section-position"
          v-model.number="sectionStore.formData.position"
          label="Posición"
          type="number"
          min="0"
        />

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
            for="edit-section-description"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Descripción
          </label>
          <textarea
            id="edit-section-description"
            v-model="sectionStore.formData.description"
            rows="3"
            class="w-full resize-none rounded-textarea border border-border bg-surface p-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </form>
    </MoleculesBaseModal>
  </section>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowLeft, Pencil } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const toast = useToast();
const spaceStore = useSpaceStore();
const sectionStore = useSectionStore();
const { isOwner } = storeToRefs(spaceStore);
const { currentSection, statuses, loading } = storeToRefs(sectionStore);

const showEditModal = ref(false);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const moduleSlug = computed(() =>
  typeof route.params.module === "string" ? route.params.module : "",
);

const selectableStatuses = computed<BaseDropdownOption[]>(() =>
  statuses.value.filter((opt) => opt.id > 0),
);

const currentStatusLabel = computed(() => {
  if (!currentSection.value) return "";
  return (
    selectableStatuses.value.find(
      (opt) => opt.id === currentSection.value?.statusId,
    )?.label ?? ""
  );
});

const resolvedColor = computed(() => {
  const c = currentSection.value?.color || "#191919";
  if (c.startsWith("#")) return c;
  return NAMED_COLORS[c.toLowerCase()] || "#191919";
});

const loadSection = async () => {
  if (!moduleSlug.value) return;
  const cached = sectionStore.sectionsList.find(
    (s) => s.slug === moduleSlug.value || String(s.id) === moduleSlug.value,
  );
  if (cached) {
    sectionStore.currentSection = {
      id: cached.id,
      slug: cached.slug,
      spaceId: cached.spaceId,
      statusId: cached.statusId,
      name: cached.name,
      description: cached.description,
      position: cached.position,
      color: cached.color,
      progress: cached.progress,
      totalTasks: cached.totalTasks,
    };
    sectionStore.assignFormFromSection(cached);
  }

  await Promise.allSettled([
    sectionStore.getSectionStatuses(),
    sectionStore.getSectionBySlug(moduleSlug.value),
  ]);
};

const openEditModal = () => {
  if (!currentSection.value) return;
  sectionStore.assignFormFromSection(currentSection.value);
  showEditModal.value = true;
};

const handleUpdateSection = async () => {
  if (!currentSection.value) return;
  if (!sectionStore.formData.name.trim()) {
    toast.error("El nombre del módulo es obligatorio.");
    return;
  }

  const result = await sectionStore.update(
    currentSection.value.id,
    spaceSlug.value,
  );
  if (result.isSuccess) {
    toast.success(result.getValue || "Módulo actualizado correctamente.");
    showEditModal.value = false;
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar el módulo.");
  }
};

const handleStatusChange = async (value: string | number) => {
  if (!currentSection.value) return;
  const newStatusId = Number(value);
  if (!newStatusId || newStatusId === currentSection.value.statusId) return;

  const result = await sectionStore.updateStatus(
    currentSection.value.id,
    newStatusId,
    spaceSlug.value,
  );
  if (result.isSuccess) {
    toast.success(result.getValue || "Estado actualizado correctamente.");
  } else {
    toast.error(result.getError?.msg || "No se pudo cambiar el estado.");
  }
};

onMounted(loadSection);
watch(moduleSlug, loadSection);
</script>
