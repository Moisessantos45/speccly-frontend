<template>
  <div class="min-h-screen bg-[#f6f8fb] text-slate-800 font-sans flex items-center justify-center p-4 sm:p-6 lg:p-8">
    <div
      class="w-full max-w-[480px] bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8 sm:p-10 relative">
      <div class="flex flex-col items-center mb-8">
        <div
          class="w-12 h-12 rounded-2xl bg-violet-600 flex items-center justify-center text-white shadow-md shadow-violet-200 mb-3.5">
          <BookOpen class="w-6 h-6" />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-2xl font-extrabold tracking-tight text-slate-900">Throughline</span>
          <span class="px-2 py-0.5 text-[10px] font-bold bg-violet-100 text-violet-700 rounded-full">Quiz</span>
        </div>
        <p class="text-xs text-slate-500 mt-1.5 text-center font-medium">
          Sistema de cuestionarios y evaluación educativa
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <MoleculesInputField label="Correo electrónico" id="email" required type="email" inputmode="email"
          v-model="email" placeholder="admin@throughline.edu" />

        <MoleculesInputField label="Contraseña" id="password" required type="password" inputmode="text"
          v-model="password" placeholder="••••••••" />

        <div class="flex items-center justify-between pt-1">
          <NuxtLink to="/forgot-password"
            class="text-xs text-violet-600 hover:text-violet-700 font-semibold transition-colors">
            ¿Olvidaste tu contraseña?
          </NuxtLink>
        </div>

        <div v-if="accountNotVerified" class="bg-amber-50 rounded-2xl border border-amber-200/60 p-4 space-y-2 text-xs">
          <p class="font-semibold text-amber-800">
            Tu cuenta aún no ha sido verificada.
          </p>
          <button type="button" @click="resendVerification"
            class="px-3 py-1.5 bg-white border border-amber-200 text-amber-700 font-semibold rounded-lg hover:bg-amber-100/50 transition-colors">
            Reenviar correo de verificación
          </button>
        </div>

        <div class="pt-2">
          <button type="submit" :disabled="loading"
            class="w-full py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl shadow-md shadow-violet-200 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60">
            <LogIn class="w-4 h-4" />
            <span>{{ loading ? "Ingresando..." : "Iniciar Sesión" }}</span>
          </button>
        </div>

        <div class="pt-4 border-t border-slate-100 text-center">
          <span class="text-xs text-slate-500">¿No tienes cuenta?</span>
          <NuxtLink to="/register"
            class="text-xs font-bold text-violet-600 hover:text-violet-700 ml-1.5 transition-colors">
            Crear una cuenta nueva
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpen, LogIn } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: false,
});

const toast = useToast();
const router = useRouter();
const authStore = useAuthStore();
const { accountNotVerified, loading } = storeToRefs(authStore);

const email = ref("");
const password = ref("");

const getProfilePath = (roleId?: number): string => {
  if (roleId === 1) return "/admin/profile";
  if (roleId === 2) return "/manager/profile";
  if (roleId === 3) return "/instructor/profile";
  if (roleId === 4) return "/user/profile";
  return "/login";
};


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
  toast.success("¡Inicio de sesión exitoso! Redirigiendo...");


  let targetPath = "/login";
  if (!authStore.authData.fullProfile) {
    targetPath = getProfilePath(authStore.authData.roleId);
  } else if (authStore.authData.roleId === 1) {
    targetPath = "/admin";
  } else if (authStore.authData.roleId === 2) {
    targetPath = "/manager"
  } else if (authStore.authData.roleId === 3) {
    targetPath = "/instructor"
  } else if (authStore.authData.roleId === 4) {
    targetPath = "/user"
  }

  router.push(targetPath);
};

const resendVerification = () => {
  authStore.forwardEmailVerification(email.value);
};
</script>
