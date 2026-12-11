<template>
  <div class="min-h-screen bg-[#f6f8fb] text-slate-800 font-sans flex items-center justify-center p-4 sm:p-6 lg:p-8">
    <div
      class="w-full max-w-[460px] bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8 sm:p-10">
      <div class="flex items-center justify-between mb-6">
        <NuxtLink to="/login"
          class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors">
          <ArrowLeft class="w-4 h-4" />
        </NuxtLink>
        <span class="text-xs font-bold tracking-wider text-violet-700 uppercase">
          RECUPERACIÓN
        </span>
        <div class="w-9"></div>
      </div>

      <div class="flex flex-col items-center mb-6 text-center">
        <div
          class="w-12 h-12 bg-violet-50 text-violet-600 rounded-2xl border border-violet-100 flex items-center justify-center shadow-xs mb-3">
          <Mail class="w-6 h-6" />
        </div>
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">Recuperar Contraseña</h1>
        <p class="text-xs text-slate-500 mt-1 max-w-[320px]">
          Ingresa tu correo institucional registrado para enviarte un enlace de restablecimiento seguro.
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <MoleculesInputField label="Correo electrónico" id="email" required type="email" inputmode="email"
          v-model="email" placeholder="usuario@throughline.edu" />

        <div class="pt-2">
          <button type="submit" :disabled="loading"
            class="w-full py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl shadow-md shadow-violet-200 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60">
            <span>{{ loading ? "Enviando..." : "Enviar Enlace de Recuperación" }}</span>
          </button>
        </div>

        <div class="text-center pt-4 border-t border-slate-100">
          <NuxtLink to="/login"
            class="text-xs font-semibold text-slate-500 hover:text-violet-600 transition inline-flex items-center gap-1.5">
            <ArrowLeft class="w-3.5 h-3.5" />
            Volver al inicio de sesión
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { Mail, ArrowLeft } from "lucide-vue-next";

definePageMeta({
  layout: false,
});

const toast = useToast();
const authStore = useAuthStore();
const { loading } = storeToRefs(authStore);
const email = ref("");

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
