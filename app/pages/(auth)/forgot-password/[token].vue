<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-8 text-ink">
    <div class="ui-modal-card w-full max-w-[420px] p-7 sm:p-8">
      <div class="mb-6 flex flex-col items-center text-center">
        <div
          class="mb-3 flex size-11 items-center justify-center rounded-full border border-border bg-canvas text-ink"
        >
          <LockKeyhole class="size-5" :stroke-width="1.75" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-ink">
          Nueva contraseña
        </h1>
        <p class="mt-1 text-xs text-ink-secondary">
          Define tu nueva clave de acceso para Speccly.
        </p>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <MoleculesInputField
          id="password"
          v-model="newPassword"
          label="Nueva contraseña"
          required
          type="password"
          inputmode="text"
          placeholder="••••••••"
        />

        <MoleculesInputField
          id="confirmPassword"
          v-model="confirmPassword"
          label="Confirmar contraseña"
          required
          type="password"
          inputmode="text"
          placeholder="••••••••"
        />

        <button
          type="submit"
          :disabled="loading"
          class="ui-btn-primary h-11 w-full text-xs disabled:opacity-60"
        >
          <span>{{ loading ? "Guardando..." : "Actualizar contraseña" }}</span>
        </button>

        <div class="border-t border-border-subtle pt-4 text-center">
          <NuxtLink
            to="/login"
            class="text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            Volver al inicio de sesión
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { LockKeyhole } from "lucide-vue-next";

definePageMeta({
  layout: false,
});

const toast = useToast();
const route = useRoute();
const authStore = useAuthStore();
const workspaceStore = useWorkspaceStore();
const { loading } = storeToRefs(authStore);

const newPassword = ref("");
const confirmPassword = ref("");

onMounted(() => {
  workspaceStore.initTheme();
});

const setToast = (message: string, isError = false) => {
  if (isError) {
    toast.error(message);
  } else {
    toast.success(message);
  }
};

const handleSubmit = async () => {
  if (newPassword.value !== confirmPassword.value) {
    setToast("Las contraseñas no coinciden.", true);
    return;
  }

  const token = route.params.token ?? "";
  if (token.toString().length === 0 || !token || typeof token !== "string") {
    setToast("Token de recuperación no válido.", true);
    return;
  }

  const result = await authStore.resetPassword(token, newPassword.value);
  if (result.isSuccess) {
    setToast(result.getMessage || "Contraseña actualizada exitosamente.");
  } else {
    setToast(
      result.getError?.msg || "Error al actualizar la contraseña.",
      true,
    );
  }
};
</script>
