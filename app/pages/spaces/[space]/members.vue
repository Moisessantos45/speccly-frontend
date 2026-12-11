<script setup lang="ts">
import { useToast } from "vue-toastification";
import { MailPlus, RefreshCw, UserCheck, UserX } from "lucide-vue-next";

definePageMeta({
  layout: "space",
  requiresAuth: true,
});

const route = useRoute();
const toast = useToast();
const spaceStore = useSpaceStore();
const workspaceStore = useWorkspaceStore();
const { currentSpace, membersList, loading } = storeToRefs(spaceStore);

type MemberTab = "all" | "active" | "pending" | "inactive";
const activeTab = ref<MemberTab>("all");
const showInviteModal = ref(false);
const showResendModal = ref(false);
const resendEmailInput = ref("");
const memberToToggleStatus = ref<{ member: SpaceMemberItem; nextStatus: number } | null>(null);

const spaceSlug = computed(() =>
  typeof route.params.space === "string" ? route.params.space : "",
);

const spaceTitle = computed(
  () => currentSpace.value?.name || workspaceStore.activeSpace.name,
);

const activeCount = computed(
  () => membersList.value.filter((m) => m.statusId === 2).length,
);
const pendingCount = computed(
  () => membersList.value.filter((m) => m.statusId === 1).length,
);
const inactiveCount = computed(
  () => membersList.value.filter((m) => m.statusId === 3).length,
);

const filteredMembers = computed(() => {
  const q = workspaceStore.globalSearch.trim().toLowerCase();
  return membersList.value.filter((m) => {
    if (activeTab.value === "active" && m.statusId !== 2) return false;
    if (activeTab.value === "pending" && m.statusId !== 1) return false;
    if (activeTab.value === "inactive" && m.statusId !== 3) return false;
    if (q) {
      return (
        m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
      );
    }
    return true;
  });
});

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
  return SPACE_STATUS_OPTIONS.find((s) => s.id === statusId)?.label ?? "Pendiente";
};

const getStatusDotClass = (statusId: number) => {
  if (statusId === 2) return "bg-tag-emerald-fg";
  if (statusId === 1) return "bg-tag-yellow-fg";
  return "bg-ink-faint";
};

const loadData = async () => {
  if (!spaceSlug.value) return;
  await Promise.allSettled([
    spaceStore.getSpaceBySlug(spaceSlug.value),
    spaceStore.getSpaceMembers(spaceSlug.value),
  ]);
};

const openInviteModal = () => {
  spaceStore.resetInviteForm();
  showInviteModal.value = true;
};

const handleInviteSubmit = async () => {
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
  if (!email.trim()) {
    toast.error("Ingresa el correo del usuario invitado.");
    return;
  }

  const result = await spaceStore.resendInvitation(spaceSlug.value, email);
  if (result.isSuccess) {
    toast.success(result.getValue || "Invitación reenviada correctamente.");
    showResendModal.value = false;
    resendEmailInput.value = "";
  } else {
    toast.error(result.getError?.msg || "No se pudo reenviar la invitación.");
  }
};

const handleRoleChange = async (member: SpaceMemberItem, value: string | number) => {
  const newRoleId = Number(value);
  if (!member.authId || !newRoleId) return;

  const result = await spaceStore.updateMemberRole(
    spaceSlug.value,
    member.authId,
    newRoleId,
  );
  if (result.isSuccess) {
    toast.success(result.getValue || "Rol actualizado correctamente.");
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar el rol.");
  }
};

const askStatusChange = (member: SpaceMemberItem, nextStatus: number) => {
  memberToToggleStatus.value = { member, nextStatus };
};

const handleConfirmStatusChange = async () => {
  if (!memberToToggleStatus.value) return;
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
    toast.success(result.getValue || "Estado actualizado correctamente.");
    memberToToggleStatus.value = null;
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar el estado.");
  }
};

onMounted(loadData);
watch(spaceSlug, loadData);
</script>

<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <h1 class="text-base font-semibold tracking-tight text-ink">
        Equipo · {{ spaceTitle }}
      </h1>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs"
          @click="showResendModal = true"
        >
          <RefreshCw class="size-3.5" :stroke-width="1.75" />
          Reenviar invitación
        </button>

        <button
          type="button"
          class="ui-btn-primary h-8 px-4 text-xs"
          @click="openInviteModal"
        >
          <MailPlus class="size-3.5" :stroke-width="1.75" />
          Invitar por correo
        </button>
      </div>
    </div>

    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-canvas/50 px-6 py-3"
    >
      <div
        class="inline-flex items-center rounded-full border border-border bg-canvas p-1"
      >
        <button
          v-for="tab in [
            { id: 'all', label: `Todos (${membersList.length})` },
            { id: 'active', label: `Activos (${activeCount})` },
            { id: 'pending', label: `Pendientes (${pendingCount})` },
            { id: 'inactive', label: `Inactivos (${inactiveCount})` },
          ] as const"
          :key="tab.id"
          type="button"
          class="rounded-full px-3.5 py-1 text-2xs font-medium tabular-nums transition-all"
          :class="
            activeTab === tab.id
              ? 'border border-border bg-surface text-ink shadow-ui-xs'
              : 'border border-transparent text-ink-secondary hover:text-ink'
          "
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div
      v-if="!filteredMembers.length"
      class="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center"
    >
      <p class="text-sm font-semibold text-ink">No hay miembros en esta vista</p>
      <p class="text-xs text-ink-muted">
        Invita colaboradores por correo electrónico para trabajar en este Space.
      </p>
      <button
        type="button"
        class="ui-btn-primary h-9 px-4 text-xs"
        @click="openInviteModal"
      >
        <MailPlus class="size-3.5" :stroke-width="1.75" />
        Invitar miembro
      </button>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[700px] border-collapse text-left">
        <thead>
          <tr class="border-b border-border-subtle text-2xs font-semibold text-ink-muted">
            <th class="px-6 py-3">Integrante</th>
            <th class="px-4 py-3">Rol</th>
            <th class="px-4 py-3">Estado</th>
            <th class="px-6 py-3 text-right">Acciones</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-border-subtle">
          <tr
            v-for="member in filteredMembers"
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
                  :options="SPACE_ROLE_OPTIONS"
                  :disabled="!member.authId || loading"
                  @change="handleRoleChange(member, $event)"
                />
              </div>
            </td>

            <td class="px-4 py-3.5">
              <span
                class="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink"
              >
                <span
                  class="size-1.5 rounded-full"
                  :class="getStatusDotClass(member.statusId)"
                />
                {{ getStatusLabel(member.statusId) }}
              </span>
            </td>

            <td class="px-6 py-3.5">
              <div class="flex items-center justify-end gap-2">
                <button
                  v-if="member.statusId === 1"
                  type="button"
                  :disabled="loading"
                  class="ui-btn-secondary h-7 px-3 text-2xs font-semibold disabled:opacity-50"
                  @click="handleResend(member.email)"
                >
                  <RefreshCw class="size-3" :stroke-width="1.75" />
                  Reenviar
                </button>

                <button
                  v-if="member.authId && member.statusId !== 3"
                  type="button"
                  :disabled="loading"
                  class="ui-btn-secondary h-7 px-3 text-2xs font-semibold hover:border-tag-red-border hover:bg-tag-red-bg hover:text-tag-red-fg disabled:opacity-50"
                  @click="askStatusChange(member, 3)"
                >
                  <UserX class="size-3" :stroke-width="1.75" />
                  Desactivar
                </button>

                <button
                  v-if="member.authId && member.statusId === 3"
                  type="button"
                  :disabled="loading"
                  class="ui-btn-secondary h-7 px-3 text-2xs font-semibold disabled:opacity-50"
                  @click="askStatusChange(member, 2)"
                >
                  <UserCheck class="size-3" :stroke-width="1.75" />
                  Activar
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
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
          <label class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary">
            Rol en el Space
          </label>
          <AtomsDynamicDropdown
            v-model="spaceStore.inviteForm.roleId"
            :options="SPACE_ROLE_OPTIONS"
            default-label="Seleccionar rol..."
          />
        </div>
      </form>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="showResendModal"
      title="Reenviar invitación pendiente"
      :confirm-label="loading ? 'Reenviando...' : 'Reenviar correo'"
      :disabled="loading"
      width="420px"
      @cancel="showResendModal = false"
      @confirm="handleResend(resendEmailInput)"
    >
      <form class="space-y-3" @submit.prevent="handleResend(resendEmailInput)">
        <p class="text-xs text-ink-secondary">
          Se generará un nuevo enlace con vigencia de 24 horas e invalidará el anterior.
        </p>
        <MoleculesInputField
          id="resend-invite-email"
          v-model="resendEmailInput"
          label="Correo del invitado"
          required
          type="email"
          inputmode="email"
          placeholder="colaborador@empresa.com"
        />
      </form>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="Boolean(memberToToggleStatus)"
      :title="
        memberToToggleStatus?.nextStatus === 3
          ? 'Desactivar miembro'
          : 'Activar miembro'
      "
      :confirm-label="
        loading
          ? 'Actualizando...'
          : memberToToggleStatus?.nextStatus === 3
            ? 'Desactivar'
            : 'Activar'
      "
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
