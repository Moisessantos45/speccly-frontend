<template>
  <section class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-xs font-medium text-ink-muted">
          Hola, {{ greetingName }}
        </p>
        <h1 class="mt-0.5 text-xl font-semibold tracking-tight text-ink">
          Mis Spaces
        </h1>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <div
          class="flex h-9 w-48 items-center rounded-full border border-border bg-surface px-3 sm:w-56"
        >
          <Search
            class="size-3.5 shrink-0 text-ink-muted"
            :stroke-width="1.75"
          />
          <input
            v-model="search"
            type="text"
            placeholder="Buscar Space..."
            class="w-full bg-transparent px-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>

        <button
          type="button"
          class="ui-btn-primary h-9 px-4 text-xs"
          @click="openCreateModal"
        >
          <Plus class="size-3.5" :stroke-width="2" />
          Nuevo Space
        </button>
      </div>
    </div>

    <div
      v-if="showSkeleton && !spacesList.length"
      class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <div
        v-for="n in 3"
        :key="n"
        class="h-47 animate-pulse rounded-card border border-border bg-surface p-5"
      />
    </div>

    <div
      v-else-if="hasLoaded"
      class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <div
        v-for="space in filteredSpaces"
        :key="space.id"
        role="button"
        tabindex="0"
        class="group flex min-h-47 cursor-pointer flex-col justify-between rounded-card border border-border bg-surface p-5 text-left transition-all hover:border-ink-muted/50 hover:shadow-ui-card"
        @click="enterSpace(space)"
        @keydown.enter="enterSpace(space)"
      >
        <div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex min-w-0 items-center gap-2.5">
              <span
                class="size-2.5 shrink-0 rounded-full"
                :style="{ backgroundColor: space.color || '#191919' }"
              />
              <h2 class="truncate text-sm font-semibold text-ink">
                {{ space.name }}
              </h2>
            </div>

            <div class="flex shrink-0 items-center gap-1">
              <button
                type="button"
                class="flex size-7 items-center justify-center rounded-full text-ink-muted opacity-0 transition-all hover:bg-surface-subtle hover:text-ink group-hover:opacity-100"
                title="Editar Space"
                @click.stop="openEditModal(space.id)"
              >
                <Pencil class="size-3.5" :stroke-width="1.75" />
              </button>
              <button
                type="button"
                class="flex size-7 items-center justify-center rounded-full text-ink-muted opacity-0 transition-all hover:bg-tag-red-bg hover:text-tag-red-fg group-hover:opacity-100"
                title="Desactivar Space"
                @click.stop="askDeactivate(space)"
              >
                <Trash2 class="size-3.5" :stroke-width="1.75" />
              </button>
              <ArrowRight
                class="size-4 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                :stroke-width="1.75"
              />
            </div>
          </div>

          <p
            class="mt-2.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary"
          >
            {{ space.description || "Sin descripción" }}
          </p>
        </div>

        <div
          class="mt-6 flex items-center justify-between border-t border-border-subtle pt-4"
        >
          <div
            class="flex items-center gap-2.5 text-2xs tabular-nums text-ink-muted"
          >
            <span>{{ space.totalSections }} módulos</span>
            <span>·</span>
            <span>{{ space.totalTasks }} tareas</span>
            <span class="text-ink-muted">
             Creado por: {{ space.ownerName }}
            </span>
          </div>

          <div class="flex items-center -space-x-1.5">
            <span
              v-for="(memberName, idx) in space.membersNames.slice(0, 4)"
              :key="`${space.id}-${idx}`"
              class="inline-flex size-6 items-center justify-center rounded-full border border-border bg-canvas text-[9px] font-semibold text-ink ring-2 ring-surface"
              :title="memberName"
            >
              {{ getInitials(memberName) }}
            </span>
            <span
              v-if="space.totalMembers > 4"
              class="inline-flex size-6 items-center justify-center rounded-full border border-border bg-surface-subtle text-[9px] font-semibold tabular-nums text-ink-secondary ring-2 ring-surface"
            >
              +{{ space.totalMembers - 4 }}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        class="flex min-h-47 flex-col items-center justify-center gap-2.5 rounded-card border border-dashed border-border bg-transparent p-5 text-center transition-colors hover:border-ink-muted hover:bg-surface"
        @click="openCreateModal"
      >
        <span
          class="flex size-10 items-center justify-center rounded-full border border-border bg-surface text-ink-secondary"
        >
          <Plus class="size-4" :stroke-width="1.75" />
        </span>
        <div>
          <p class="text-xs font-semibold text-ink">Crear nuevo Space</p>
          <p class="mt-0.5 text-2xs text-ink-muted">
            Agrupa módulos, tareas y equipo
          </p>
        </div>
      </button>
    </div>

    <div
      v-if="spaceStore.paginated.totalPages > 1"
      class="flex items-center justify-center gap-2 pt-2"
    >
      <button
        type="button"
        class="ui-btn-secondary h-8 px-3.5 text-xs disabled:opacity-40"
        :disabled="spaceStore.paginated.page <= 1 || loading"
        @click="changePage(spaceStore.paginated.page - 1)"
      >
        Anterior
      </button>
      <span class="px-2 text-xs tabular-nums text-ink-secondary">
        {{ spaceStore.paginated.page }} / {{ spaceStore.paginated.totalPages }}
      </span>
      <button
        type="button"
        class="ui-btn-secondary h-8 px-3.5 text-xs disabled:opacity-40"
        :disabled="
          spaceStore.paginated.page >= spaceStore.paginated.totalPages ||
          loading
        "
        @click="changePage(spaceStore.paginated.page + 1)"
      >
        Siguiente
      </button>
    </div>

    <MoleculesBaseModal
      :hidden="showModal"
      :title="editingId ? 'Editar Space' : 'Nuevo Space'"
      :confirm-label="
        loading ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Crear Space'
      "
      :disabled="loading"
      width="420px"
      @cancel="closeModal"
      @confirm="handleClickSpace"
    >
      <form class="space-y-3.5" @submit.prevent="handleClickSpace">
        <MoleculesInputField
          id="space-name"
          v-model="spaceStore.formData.name"
          label="Nombre"
          required
          type="text"
          placeholder="Ej. Producto Web, Marketing..."
        />

        <div>
          <label
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Tipo de Space
          </label>
          <AtomsDynamicDropdown
            v-model="spaceStore.formData.spaceTypeId"
            :options="types"
            default-label="Seleccionar tipo..."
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
                spaceStore.formData.color === hex
                  ? 'border-ink ring-2 ring-ink/20'
                  : 'border-border bg-canvas'
              "
              @click="spaceStore.formData.color = hex"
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
                v-model="spaceStore.formData.color"
                type="color"
                class="size-8 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
          </div>
        </div>

        <div>
          <label
            for="space-description"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Descripción
          </label>
          <textarea
            id="space-description"
            v-model="spaceStore.formData.description"
            rows="3"
            placeholder="Descripción breve (opcional)"
            class="w-full resize-none rounded-textarea border border-border bg-surface p-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </form>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="Boolean(spaceToDeactivate)"
      title="Desactivar Space"
      cancel-label="Cancelar"
      :confirm-label="loading ? 'Desactivando...' : 'Desactivar'"
      :disabled="loading"
      width="420px"
      @cancel="spaceToDeactivate = null"
      @confirm="handleConfirmDeactivate"
    >
      <div class="space-y-2 text-xs leading-relaxed text-ink-secondary">
        <p>
          ¿Seguro que deseas desactivar el Space
          <strong class="font-semibold text-ink">{{
            spaceToDeactivate?.name
          }}</strong
          >?
        </p>
        <p class="text-ink-muted">
          Dejará de aparecer en tu lista activa y para los miembros del equipo.
          Solo el dueño puede realizar esta acción.
        </p>
      </div>
    </MoleculesBaseModal>
  </section>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowRight, Pencil, Plus, Search, Trash2 } from "lucide-vue-next";

definePageMeta({
  layout: "default",
  requiresAuth: true,
});

const toast = useToast();
const route = useRoute();
const router = useRouter();
const spaceStore = useSpaceStore();
const userStore = useUserStore();
const { spacesList, types, loading } = storeToRefs(spaceStore);

const search = ref("");
const hasLoaded = ref(false);
const showSkeleton = useDelayedLoading(loading);
const showModal = ref(false);
const editingId = ref<number | null>(null);
const spaceToDeactivate = ref<Space | null>(null);

const queryId = computed(() =>
  typeof route.query.id === "string" ? parseInt(route.query.id, 10) : 0,
);

const greetingName = computed(
  () =>
    userStore.dataForm?.firstName?.trim() ||
    userStore.dataForm?.email?.split("@")[0] ||
    "Usuario",
);

const filteredSpaces = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return spacesList.value;
  return spacesList.value.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q),
  );
});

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

const getData = async () => {
  await Promise.allSettled([
    spaceStore.getSpaceTypes(),
    spaceStore.getSpaces(),
  ]);
  hasLoaded.value = true;
};

const openCreateModal = () => {
  editingId.value = null;
  spaceStore.resetFormData();
  showModal.value = true;
};

const openEditModal = async (id: number) => {
  router.replace({ query: { id: id.toString() } });
  editingId.value = id;
  showModal.value = true;
  const result = await spaceStore.getSpaceById(id);
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "No se pudo cargar el Space.");
    closeModal();
  }
};

const closeModal = () => {
  showModal.value = false;
  editingId.value = null;
  spaceStore.resetFormData();
  if (queryId.value) {
    router.replace({ query: {} });
  }
};

const handleClickSpace = async () => {
  if (!spaceStore.formData.name.trim()) {
    toast.error("El nombre del Space es obligatorio.");
    return;
  }

  if (!spaceStore.formData.spaceTypeId) {
    toast.error("Selecciona un tipo de Space.");
    return;
  }

  const targetId = editingId.value || queryId.value;
  const result = targetId
    ? await spaceStore.update(targetId)
    : await spaceStore.create();

  if (result.isSuccess) {
    toast.success(
      result.getValue ||
        (targetId
          ? "Space actualizado correctamente."
          : "Space creado correctamente."),
    );
    closeModal();
  } else {
    toast.error(result.getError?.msg || "Error al guardar el Space.");
  }
};

const askDeactivate = (space: Space) => {
  spaceToDeactivate.value = space;
};

const handleConfirmDeactivate = async () => {
  if (!spaceToDeactivate.value) return;
  const result = await spaceStore.deactivate(spaceToDeactivate.value.id);
  if (result.isSuccess) {
    toast.success(result.getValue || "Espacio desactivado correctamente.");
    spaceToDeactivate.value = null;
  } else {
    toast.error(result.getError?.msg || "No se pudo desactivar el espacio.");
  }
};

const changePage = async (page: number) => {
  spaceStore.paginated.page = page;
  await spaceStore.getSpaces();
};

const enterSpace = (space: Space) => {
  navigateTo(`/spaces/${space.slug || space.id}`);
};

onMounted(async () => {
  await getData();
  if (queryId.value > 0) {
    await openEditModal(queryId.value);
  }
});
</script>
