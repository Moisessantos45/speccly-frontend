<script setup lang="ts">
import { MailPlus, Trash2 } from "lucide-vue-next";

const store = useWorkspaceStore();

type MemberTab = "all" | "admin" | "member" | "pending";
const activeTab = ref<MemberTab>("all");

const basePath = computed(() => `/spaces/${store.activeSpace.slug}`);

const adminCount = computed(
  () => store.activeSpaceMembers.filter((m) => m.role === "admin").length
);
const memberOnlyCount = computed(
  () => store.activeSpaceMembers.filter((m) => m.role === "member").length
);

const filteredMembers = computed(() => {
  const q = store.globalSearch.trim().toLowerCase();
  return store.activeSpaceMembers.filter((m) => {
    if (activeTab.value === "admin" && m.role !== "admin") return false;
    if (activeTab.value === "member" && m.role !== "member") return false;
    if (q) {
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q)
      );
    }
    return true;
  });
});

function getMemberWorkload(memberId: string) {
  const list = store.activeSpaceTasks.filter((t) => t.assigneeId === memberId);
  return { total: list.length };
}
</script>

<template>
  <section class="ui-workspace-card">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <h1 class="text-base font-semibold tracking-tight text-ink">
        Equipo · {{ store.activeSpace.name }}
      </h1>

      <button
        type="button"
        class="ui-btn-primary h-8 px-4 text-xs"
        @click="store.showInviteModal = true"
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
          v-for="tab in [
            { id: 'all', label: `Todos (${store.activeSpaceMembers.length})` },
            { id: 'admin', label: `Admins (${adminCount})` },
            { id: 'member', label: `Colaboradores (${memberOnlyCount})` },
            {
              id: 'pending',
              label: `Invitaciones (${store.activeSpaceInvitations.length})`,
            },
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

    <div v-if="activeTab !== 'pending'" class="overflow-x-auto">
      <table class="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr class="border-b border-border-subtle text-2xs font-semibold text-ink-muted">
            <th class="px-6 py-3">Integrante</th>
            <th class="px-4 py-3">Rol</th>
            <th class="px-4 py-3">Tareas</th>
            <th class="px-6 py-3 text-right">Acciones</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-border-subtle">
          <tr
            v-for="member in filteredMembers"
            :key="member.id"
            class="transition-colors hover:bg-canvas/60"
          >
            <td class="px-6 py-3.5">
              <div class="flex items-center gap-3">
                <WorkspaceMemberAvatar
                  :initials="member.initials"
                  :color="member.avatarColor"
                  size="md"
                />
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
              <span
                class="inline-flex items-center rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink"
              >
                {{ member.role === "admin" ? "Administrador" : "Colaborador" }}
              </span>
            </td>

            <td class="px-4 py-3.5 text-xs tabular-nums text-ink-secondary">
              {{ getMemberWorkload(member.id).total }} tareas
            </td>

            <td class="px-6 py-3.5">
              <div class="flex items-center justify-end gap-2">
                <NuxtLink
                  :to="`${basePath}/tasks?member=${member.id}`"
                  class="ui-btn-secondary h-7 px-3 text-2xs font-semibold"
                >
                  Ver tareas
                </NuxtLink>

                <button
                  v-if="store.isCurrentUserAdmin && !member.isOwner"
                  type="button"
                  class="ui-btn-secondary h-7 px-2.5 text-2xs"
                  @click="store.toggleMemberRole(member.id)"
                >
                  {{ member.role === "admin" ? "Hacer miembro" : "Hacer admin" }}
                </button>

                <button
                  v-if="store.isCurrentUserAdmin && !member.isOwner"
                  type="button"
                  class="flex size-7 items-center justify-center rounded-full border border-border text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
                  title="Remover del Space"
                  @click="store.removeMemberFromSpace(member.id)"
                >
                  <Trash2 class="size-3.5" :stroke-width="1.75" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-if="activeTab === 'all' || activeTab === 'pending'"
      class="border-t border-border-subtle bg-canvas/40 p-6"
    >
      <h2 class="mb-3 text-xs font-semibold text-ink">
        Invitaciones pendientes ({{ store.activeSpaceInvitations.length }})
      </h2>

      <div
        v-if="!store.activeSpaceInvitations.length"
        class="rounded-2xl border border-dashed border-border bg-surface py-8 text-center text-xs text-ink-muted"
      >
        No hay invitaciones pendientes.
      </div>

      <div v-else class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          v-for="inv in store.activeSpaceInvitations"
          :key="inv.id"
          class="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
        >
          <div class="min-w-0 flex-1">
            <p class="truncate text-xs font-semibold text-ink">
              {{ inv.email }}
            </p>
            <p class="mt-0.5 text-2xs text-ink-muted">
              {{ inv.role === "admin" ? "Administrador" : "Colaborador" }} · {{ inv.sentAt }}
            </p>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="ui-btn-secondary h-7 px-3 text-2xs font-semibold"
              @click="store.acceptInvitationMock(inv.id)"
            >
              Aceptar
            </button>
            <button
              type="button"
              class="flex size-7 items-center justify-center rounded-full border border-border text-ink-muted hover:bg-surface-subtle hover:text-ink"
              title="Cancelar invitación"
              @click="store.cancelInvitation(inv.id)"
            >
              <Trash2 class="size-3.5" :stroke-width="1.75" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
