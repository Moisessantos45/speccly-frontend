<template>
  <div class="min-h-screen bg-[#f6f8fb] text-slate-800 font-sans flex items-center justify-center p-4 sm:p-6 lg:p-8">
    <div
      class="w-full max-w-[460px] bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8 sm:p-10 text-center">
      <div
        class="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 flex items-center justify-center mx-auto mb-4">
        <CheckCircle2 class="w-8 h-8" />
      </div>

      <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">Cuenta Verificada</h1>

      <p class="text-xs text-slate-500 leading-relaxed mb-6">
        Tu correo electrónico ha sido confirmado satisfactoriamente. Ya tienes acceso completo a Throughline Quiz.
      </p>

      <NuxtLink to="/login"
        class="w-full py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl shadow-md shadow-violet-200 inline-flex items-center justify-center gap-2 transition-all">
        <span>Ir a Iniciar Sesión</span>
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
const { alertMessage, loading } = storeToRefs(authStore);

watch(
  () => route.params.token,
  (newToken) => {
    if (typeof newToken === "string") {
      authStore.verifyAccount(newToken);
    }
  },
  { immediate: true },
);
</script>
