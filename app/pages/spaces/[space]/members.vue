<template>
  <section
    v-if="!isManager"
    class="ui-workspace-card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
  >
    <span
      class="flex size-11 items-center justify-center rounded-full border border-border bg-canvas text-ink-muted"
    >
      <Lock class="size-5" :stroke-width="1.75" />
    </span>
    <p class="text-sm font-semibold text-ink">
      Acceso restringido a administradores del Space
    </p>
    <p class="max-w-sm text-xs text-ink-muted">
      Solo el creador y los líderes del Space pueden ver y administrar la lista de miembros.
    </p>
    <NuxtLink
      :to="`/spaces/${spaceSlug}`"
      class="ui-btn-primary mt-1 h-9 px-4 text-xs"
    >
      Volver al Space
    </NuxtLink>
  </section>

  <section v-else class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <h1 class="text-base font-semibold tracking-tight text-ink">
        Miembros del Space
      </h1>

      <button
        v-if="isOwner"
        type="button"
        class="ui-btn-primary h-8 px-4 text-xs"
        @click="openInviteModal"
      >
        <MailPlus class="size-3.5" :stroke-width="1.75" />
        Invitar por correo
      </button>
    </div>

    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-canvas/50 px-6 py-3"
    >
      <div
        class="inline-flex items-center rounded-full border border-border bg-canvas p-1"
      >
        <button
          v-for="tab in statusesMember"
          :key="tab.id"
          type="button"
          :disabled="loading"
          class="rounded-full px-3.5 py-1 text-2xs font-medium tabular-nums transition-all disabled:opacity-60"
          :class="
            activeStateId === tab.id
              ? 'border border-border bg-surface text-ink shadow-ui-xs'
              : 'border border-transparent text-ink-secondary hover:text-ink'
          "
          @click="changePage(1, tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div
      v-if="showSkeleton && !membersList.length"
      class="space-y-2.5 p-6"
    >
      <div
        v-for="n in 3"
        :key="n"
        class="h-12 animate-pulse rounded-xl bg-canvas"
      />
    </div>

    <div
      v-else-if="hasLoaded && !membersList.length"
      class="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center"
    >
      <p class="text-sm font-semibold text-ink">
        No hay miembros en esta vista
      </p>
      <p class="text-xs text-ink-muted">
        Invita colaboradores por correo electrónico para trabajar en este Space.
      </p>
      <button
        v-if="isOwner"
        type="button"
        class="ui-btn-primary h-9 px-4 text-xs"
        @click="openInviteModal"
      >
        <MailPlus class="size-3.5" :stroke-width="1.75" />
        Invitar miembro
      </button>
    </div>

    <div v-else-if="membersList.length" class="pb-5">
      <div class="overflow-x-auto">
        <table class="w-full min-w-175 border-collapse text-left">
          <thead>
            <tr
              class="border-b border-border-subtle text-2xs font-semibold text-ink-muted"
            >
              <th class="px-6 py-3">Integrante</th>
              <th class="px-4 py-3">Rol</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-6 py-3 text-right">Acciones</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-border-subtle">
            <tr
              v-for="member in membersList"
              :key="member.authId || member.email"
              class="transition-colors hover:bg-canvas/60"
            >
              <td class="px-6 py-3.5">
                <div class="flex items-center gap-3">
                  <span
                    class="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-canvas text-xs font-semibold text-ink"
                  >
                    {{ getInitials(member.name) }}
                  </span>
                  <div class="min-w-0">
                    <p class="truncate text-xs font-semibold text-ink">
                      {{ member.name }}
                    </p>
                    <p class="truncate text-2xs text-ink-muted">
                      {{ member.email }}
                    </p>
                  </div>
                </div>
              </td>

              <td class="px-4 py-3.5">
                <div class="w-40">
                  <AtomsDynamicDropdown
                    :model-value="member.roleId"
                    :options="roles"
                    :disabled="!isOwner || !member.authId || loading"
                    @change="handleRoleChange(member, $event)"
                  />
                </div>
              </td>

              <td class="px-4 py-3.5">
                <div class="w-40">
                  <AtomsDynamicDropdown
                    :model-value="member.statusId"
                    :options="selectableStatuses"
                    :disabled="!isOwner || !member.authId || loading"
                    @change="handleStatusSelect(member, $event)"
                  />
                </div>
              </td>

              <td class="px-6 py-3.5">
                <div class="flex items-center justify-end">
                  <button
                    v-if="isOwner && member.statusId === 1"
                    type="button"
                    :disabled="loading"
                    class="ui-btn-secondary h-8 px-3 text-2xs font-semibold disabled:opacity-50"
                    @click="handleResend(member.email)"
                  >
                    <RefreshCw class="size-3" :stroke-width="1.75" />
                    Reenviar invitación
                  </button>
                  <span v-else class="text-xs text-ink-faint">—</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <MoleculesPageNavigator
        :total="spaceStore.paginatedMembers.total"
        :page="spaceStore.paginatedMembers.page"
        :total-pages="spaceStore.paginatedMembers.totalPages"
        :change-page="(newPage: number) => changePage(newPage)"
      />
    </div>

    <MoleculesBaseModal
      :hidden="showInviteModal"
      title="Invitar miembro por correo"
      :confirm-label="loading ? 'Enviando...' : 'Enviar invitación'"
      :disabled="loading"
      width="420px"
      @cancel="showInviteModal = false"
      @confirm="handleInviteSubmit"
    >
      <form class="space-y-4" @submit.prevent="handleInviteSubmit">
        <MoleculesInputField
          id="invite-member-email"
          v-model="spaceStore.inviteForm.email"
          label="Correo electrónico registrado"
          required
          type="email"
          inputmode="email"
          placeholder="colaborador@empresa.com"
        />

        <div>
          <label
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Rol en el Space
          </label>
          <AtomsDynamicDropdown
            v-model="spaceStore.inviteForm.roleId"
            :options="roles"
            default-label="Seleccionar rol..."
          />
        </div>
      </form>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="Boolean(memberToToggleStatus)"
      title="Cambiar estado del miembro"
      :confirm-label="loading ? 'Actualizando...' : 'Confirmar'"
      :disabled="loading"
      width="420px"
      @cancel="memberToToggleStatus = null"
      @confirm="handleConfirmStatusChange"
    >
      <p class="text-xs leading-relaxed text-ink-secondary">
        ¿Confirmas cambiar el estado de
        <strong class="font-semibold text-ink">
          {{ memberToToggleStatus?.member.name }}
        </strong>
        a
        <strong class="font-semibold text-ink">
          {{ getStatusLabel(memberToToggleStatus?.nextStatus ?? 2) }}
        </strong>?
      </p>
    </MoleculesBaseModal>
  </section>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { Lock, MailPlus, RefreshCw } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const toast = useToast();
const spaceStore = useSpaceStore();
const { roles, membersList, statusesMember, loading, isOwner, isManager } =
  storeToRefs(spaceStore);

const showInviteModal = ref(false);
const hasLoaded = ref(false);
const showSkeleton = useDelayedLoading(loading);
const memberToToggleStatus = ref<{
  member: SpaceMemberItem;
  nextStatus: number;
} | null>(null);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const activeStateId = computed(() => spaceStore.paginatedMembers.state ?? 0);

const getInitials = (name: string) => {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
};

const getStatusLabel = (statusId: number) => {
  return (
    statusesMember.value.find((s) => s.id === statusId)?.label ??
    "Pendiente"
  );
};

const selectableStatuses = computed(() => {
  return statusesMember.value.filter((s) => s.id !== 0);
});

const changePage = (newPage: number, statusId?: number) => {
  if (loading.value || !spaceSlug.value) return;

  if (statusId !== undefined) {
    spaceStore.paginatedMembers.state = statusId === 0 ? undefined : statusId;
  }

  if (
    statusId === undefined &&
    (newPage < 1 || newPage > spaceStore.paginatedMembers.totalPages)
  ) {
    return;
  }

  spaceStore.paginatedMembers.page = newPage;
  spaceStore.getSpaceMembers(spaceSlug.value);
};

const loadData = async () => {
  if (!spaceSlug.value || !isManager.value) return;
  spaceStore.paginatedMembers.page = 1;
  spaceStore.paginatedMembers.state = undefined;
  await Promise.allSettled([
    spaceStore.getSpaceRoles(),
    spaceStore.getSpaceBySlug(spaceSlug.value),
    spaceStore.getSpaceStatusesMember(),
    spaceStore.getSpaceMembers(spaceSlug.value),
  ]);
  hasLoaded.value = true;
};

const openInviteModal = () => {
  if (!isOwner.value) return;
  spaceStore.resetInviteForm();
  const defaultRole = roles.value[0]?.id;
  if (defaultRole) {
    spaceStore.inviteForm.roleId = defaultRole;
  }
  showInviteModal.value = true;
};

const handleInviteSubmit = async () => {
  if (!isOwner.value) return;
  if (!spaceStore.inviteForm.email.trim()) {
    toast.error("Ingresa un correo electrónico válido.");
    return;
  }

  const result = await spaceStore.inviteMember(spaceSlug.value);
  if (result.isSuccess) {
    toast.success(result.getValue || "Invitación enviada correctamente.");
    showInviteModal.value = false;
  } else {
    toast.error(result.getError?.msg || "No se pudo invitar al miembro.");
  }
};

const handleResend = async (email: string) => {
  if (!isOwner.value || !email.trim()) return;

  const result = await spaceStore.resendInvitation(spaceSlug.value, email);
  if (result.isSuccess) {
    toast.success(result.getValue || "Invitación reenviada correctamente.");
  } else {
    toast.error(result.getError?.msg || "No se pudo reenviar la invitación.");
  }
};

const handleRoleChange = async (
  member: SpaceMemberItem,
  value: string | number,
) => {
  if (!isOwner.value) return;
  const newRoleId = Number(value);
  if (!member.authId || !newRoleId || newRoleId === member.roleId) return;

  const result = await spaceStore.updateMemberRole(
    spaceSlug.value,
    member.authId,
    newRoleId,
  );
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "No se pudo actualizar el rol.");
  }
};

const handleStatusSelect = (
  member: SpaceMemberItem,
  value: string | number,
) => {
  if (!isOwner.value) return;
  const nextStatus = Number(value);
  if (!member.authId || !nextStatus || nextStatus === member.statusId) return;
  memberToToggleStatus.value = { member, nextStatus };
};

const handleConfirmStatusChange = async () => {
  if (!isOwner.value || !memberToToggleStatus.value) return;
  const { member, nextStatus } = memberToToggleStatus.value;
  if (!member.authId) {
    toast.error("Este miembro aún no tiene un identificador activo.");
    memberToToggleStatus.value = null;
    return;
  }

  const result = await spaceStore.updateMemberStatus(
    spaceSlug.value,
    member.authId,
    nextStatus,
  );
  if (result.isSuccess) {
    memberToToggleStatus.value = null;
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar el estado.");
  }
};

onMounted(loadData);
watch([spaceSlug, isManager], ([slug, manager]) => {
  if (slug && manager) loadData();
});
</script>
