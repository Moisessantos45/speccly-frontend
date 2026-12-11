<template>
  <div class="min-h-screen bg-[#f6f8fb] text-slate-800 font-sans flex items-center justify-center p-4 sm:p-6 lg:p-8">
    <div
      class="w-full max-w-[460px] bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8 sm:p-10">
      <div class="flex flex-col items-center mb-6 text-center">
        <div
          class="w-12 h-12 bg-violet-50 text-violet-600 rounded-2xl border border-violet-100 flex items-center justify-center shadow-xs mb-3">
          <LockKeyhole class="w-6 h-6" />
        </div>
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">Nueva Contraseña</h1>
        <p class="text-xs text-slate-500 mt-1">
          Ingresa tu nueva clave de acceso para Throughline Quiz.
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <MoleculesInputField label="Nueva Contraseña" id="password" required type="password" inputmode="text"
          v-model="newPassword" placeholder="••••••••" />

        <MoleculesInputField label="Confirmar Contraseña" id="confirmPassword" required type="password" inputmode="text"
          v-model="confirmPassword" placeholder="••••••••" />

        <div class="pt-2">
          <button type="submit" :disabled="loading"
            class="w-full py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl shadow-md shadow-violet-200 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60">
            <span>{{ loading ? "Guardando..." : "Actualizar Contraseña" }}</span>
          </button>
        </div>

        <div class="text-center pt-3 border-t border-slate-100">
          <NuxtLink to="/login" class="text-xs font-semibold text-slate-500 hover:text-violet-600 transition">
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
const { loading } = storeToRefs(authStore);

const newPassword = ref("");
const confirmPassword = ref("");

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
