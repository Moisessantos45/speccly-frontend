<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-8 text-ink">
    <div class="ui-modal-card w-full max-w-105 p-7 text-center sm:p-8">
      <div
        class="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg">
        <CheckCircle2 class="size-6" :stroke-width="1.75" />
      </div>

      <h1 class="mb-2 text-xl font-semibold tracking-tight text-ink">
        Cuenta verificada
      </h1>

      <p class="mb-6 text-xs leading-relaxed text-ink-secondary">
        Tu correo electrónico ha sido confirmado. Ya puedes iniciar sesión en Speccly.
      </p>

      <NuxtLink to="/login" class="ui-btn-primary h-11 w-full text-xs">
        <span>Ir a iniciar sesión</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckCircle2 } from "lucide-vue-next";

definePageMeta({
  layout: false,
});

const route = useRoute();
const authStore = useAuthStore();
const workspaceStore = useWorkspaceStore();
const { alertMessage, loading } = storeToRefs(authStore);

onMounted(() => {
  workspaceStore.initTheme();
});

watch(
  () => route.params.token,
  (newToken) => {
    if (typeof newToken === "string" && "verifyAccount" in authStore) {
      authStore.verifyAccount(newToken);
    }
  },
  { immediate: true },
);
</script>
