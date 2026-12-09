<script setup lang="ts">
import { ChevronDown, Mail, Shield, X } from "lucide-vue-next";

const store = useWorkspaceStore();

const email = ref("");
const role = ref<MemberRole>("member");
const note = ref("");

watch(
  () => store.showInviteModal,
  (open) => {
    if (open) {
      email.value = "";
      role.value = "member";
      note.value = "";
    }
  }
);

function handleSubmit() {
  if (!email.value.trim()) return;
  store.inviteMemberByEmail({
    email: email.value,
    role: role.value,
    note: note.value,
  });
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
        v-if="store.showInviteModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[1px]"
        @click.self="store.showInviteModal = false"
      >
        <div class="ui-modal-card w-full max-w-[360px] p-5" role="dialog" aria-modal="true">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold text-ink">Invitar por correo</h2>
              <p class="text-2xs text-ink-muted">
                Agregar colaborador a {{ store.activeSpace.name }}
              </p>
            </div>
            <button
              type="button"
              class="flex size-7 items-center justify-center rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              @click="store.showInviteModal = false"
            >
              <X class="size-4" :stroke-width="1.75" />
            </button>
          </div>

          <form class="space-y-3" @submit.prevent="handleSubmit">
            <div class="relative flex items-center">
              <Mail
                class="pointer-events-none absolute left-3.5 size-4 text-ink-secondary"
                :stroke-width="1.75"
              />
              <input
                v-model="email"
                type="email"
                required
                placeholder="colaborador@empresa.com"
                class="ui-input-pill pl-10"
              />
            </div>

            <div class="relative flex items-center">
              <Shield
                class="pointer-events-none absolute left-3.5 size-4 text-ink-secondary"
                :stroke-width="1.75"
              />
              <select
                v-model="role"
                class="ui-input-pill appearance-none pl-10 pr-8"
              >
                <option value="member" class="bg-surface text-ink">
                  Rol: Colaborador (ejecuta tareas asignadas)
                </option>
                <option value="admin" class="bg-surface text-ink">
                  Rol: Administrador (revisa, asigna y filtra todo)
                </option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute right-3.5 size-3.5 text-ink-muted"
                :stroke-width="1.75"
              />
            </div>

            <textarea
              v-model="note"
              rows="3"
              placeholder="Mensaje de invitación opcional..."
              class="w-full resize-none rounded-textarea border border-border bg-transparent p-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />

            <button type="submit" class="ui-btn-primary h-11 w-full text-xs">
              Enviar invitación por correo
            </button>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
