<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-8 text-ink">
    <div class="ui-modal-card w-full max-w-[420px] p-7 sm:p-8">
      <div class="mb-6 flex items-center justify-between">
        <NuxtLink
          to="/login"
          class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-ink"
          title="Volver"
        >
          <ArrowLeft class="size-4" :stroke-width="1.75" />
        </NuxtLink>
        <span class="text-xs font-semibold text-ink-secondary">
          Recuperación
        </span>
        <div class="size-9" />
      </div>

      <div class="mb-6 flex flex-col items-center text-center">
        <div
          class="mb-3 flex size-11 items-center justify-center rounded-full border border-border bg-canvas text-ink"
        >
          <Mail class="size-5" :stroke-width="1.75" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-ink">
          Recuperar contraseña
        </h1>
        <p class="mt-1 max-w-[300px] text-xs text-ink-secondary">
          Ingresa tu correo registrado para enviarte un enlace de restablecimiento.
        </p>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <MoleculesInputField
          id="email"
          v-model="email"
          label="Correo electrónico"
          required
          type="email"
          inputmode="email"
          placeholder="tu@correo.com"
        />

        <button
          type="submit"
          :disabled="loading"
          class="ui-btn-primary h-11 w-full text-xs disabled:opacity-60"
        >
          <span>{{ loading ? "Enviando..." : "Enviar enlace" }}</span>
        </button>

        <div class="border-t border-border-subtle pt-4 text-center">
          <NuxtLink
            to="/login"
            class="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            <ArrowLeft class="size-3.5" :stroke-width="1.75" />
            Volver al inicio de sesión
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowLeft, Mail } from "lucide-vue-next";

definePageMeta({
  layout: false,
});

const toast = useToast();
const authStore = useAuthStore();
const workspaceStore = useWorkspaceStore();
const { loading } = storeToRefs(authStore);
const email = ref("");

onMounted(() => {
  workspaceStore.initTheme();
});

const handleSubmit = async () => {
  const result = await authStore.forgotPassword(email.value);
  if (result.isSuccess) {
    toast.success(
      result.getMessage || "Correo de recuperación enviado exitosamente.",
    );
  } else {
    toast.error(
      result.getError?.msg || "Error al enviar el correo de recuperación.",
    );
  }
};
</script>
