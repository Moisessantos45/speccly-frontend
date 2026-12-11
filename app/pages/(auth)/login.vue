<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-8 text-ink">
    <div class="ui-modal-card w-full max-w-[420px] p-7 sm:p-8">
      <div class="mb-6 flex flex-col items-center text-center">
        <NuxtLink
          to="/"
          class="mb-3 flex size-11 items-center justify-center rounded-full bg-primary text-primary-fg shadow-ui-btn"
        >
          <span class="size-5 rounded-full border-2 border-current" />
        </NuxtLink>
        <h1 class="text-xl font-semibold tracking-tight text-ink">Iniciar sesión</h1>
        <p class="mt-1 text-xs text-ink-secondary">
          Accede a tus Spaces en Speccly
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

        <MoleculesInputField
          id="password"
          v-model="password"
          label="Contraseña"
          required
          type="password"
          inputmode="text"
          placeholder="••••••••"
        />

        <div class="flex items-center justify-end">
          <NuxtLink
            to="/forgot-password"
            class="text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            ¿Olvidaste tu contraseña?
          </NuxtLink>
        </div>

        <div
          v-if="accountNotVerified"
          class="space-y-2.5 rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg p-4 text-xs"
        >
          <p class="font-semibold text-tag-yellow-fg">
            Tu cuenta aún no ha sido verificada.
          </p>
          <button
            type="button"
            class="ui-btn-secondary h-8 px-3 text-2xs font-semibold"
            @click="resendVerification"
          >
            Reenviar correo de verificación
          </button>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="ui-btn-primary h-11 w-full text-xs disabled:opacity-60"
        >
          <LogIn class="size-4" :stroke-width="1.75" />
          <span>{{ loading ? "Ingresando..." : "Iniciar sesión" }}</span>
        </button>

        <div class="border-t border-border-subtle pt-4 text-center text-xs text-ink-secondary">
          ¿No tienes cuenta?
          <NuxtLink
            to="/register"
            class="ml-1 font-semibold text-ink hover:underline"
          >
            Crear cuenta
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LogIn } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: false,
});

const toast = useToast();
const authStore = useAuthStore();
const workspaceStore = useWorkspaceStore();
const { accountNotVerified, loading } = storeToRefs(authStore);

const email = ref("");
const password = ref("");

onMounted(() => {
  workspaceStore.initTheme();
});

const handleSubmit = async () => {
  const result = await authStore.login(email.value, password.value);
  if (!result.isSuccess) {
    toast.error(
      result.getError?.msg ||
      "Error al iniciar sesión. Por favor, intenta nuevamente.",
    );
    return;
  }

  await authStore.getSession();
  toast.success("¡Inicio de sesión exitoso!");

  navigateTo("/spaces");
};

const resendVerification = () => {
  authStore.forwardEmailVerification(email.value);
};
</script>
