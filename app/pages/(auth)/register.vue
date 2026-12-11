<template>
  <div class="min-h-screen bg-[#f6f8fb] text-slate-800 font-sans flex items-center justify-center p-4 sm:p-6 lg:p-8">
    <div
      class="w-full max-w-[520px] bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8 sm:p-10">
      <div class="flex items-center justify-between mb-6">
        <NuxtLink to="/login"
          class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors">
          <ChevronLeft class="w-4 h-4" />
        </NuxtLink>
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center text-white">
            <BookOpen class="w-3.5 h-3.5" />
          </div>
          <span class="text-xs font-bold tracking-wider text-violet-700 uppercase">
            REGISTRO SYSQUIZ
          </span>
        </div>
        <div class="w-9"></div>
      </div>

      <div class="mb-6 text-center">
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">Crear Cuenta</h1>
        <p class="text-xs text-slate-500 mt-1">
          Únete a la plataforma de evaluación interactiva Throughline
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <MoleculesInputField label="Correo electrónico" id="email" required type="email" inputmode="email"
          v-model="email" placeholder="catherine.lee@throughline.edu" />

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-600">Tipo de perfil / Rol</label>
          <div class="grid grid-cols-2 gap-2">
            <label class="flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all text-xs"
              :class="userRole === 'user' ? 'border-violet-500 bg-violet-50/50 text-violet-900 font-semibold shadow-xs' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'">
              <input type="radio" value="user" v-model="userRole" class="text-violet-600 focus:ring-violet-500" />
              <div>
                <p class="font-bold leading-tight">Usuario Normal</p>
                <p class="text-[10px] text-slate-400">Responder cuestionarios</p>
              </div>
            </label>

            <label class="flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all text-xs"
              :class="userRole === 'instructor' ? 'border-violet-500 bg-violet-50/50 text-violet-900 font-semibold shadow-xs' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'">
              <input type="radio" value="instructor" v-model="userRole" class="text-violet-600 focus:ring-violet-500" />
              <div>
                <p class="font-bold leading-tight">Instructor</p>
                <p class="text-[10px] text-slate-400">Crear lecciones y grupos</p>
              </div>
            </label>
          </div>
        </div>

        <MoleculesInputField label="Contraseña" id="password" required type="password" inputmode="text"
          v-model="password" placeholder="Mínimo 8 caracteres" />

        <MoleculesInputField label="Confirmar Contraseña" id="confirmPassword" required type="password" inputmode="text"
          v-model="confirmPassword" placeholder="Repite tu contraseña" />

        <div class="bg-slate-50 rounded-2xl border border-slate-100 p-3.5 space-y-1.5">
          <p class="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            Requisitos de seguridad
          </p>
          <div class="grid grid-cols-2 gap-1.5">
            <div v-for="req in requirements" :key="req.label" class="flex items-center gap-1.5 text-[11px] font-medium"
              :class="req.met ? 'text-emerald-600' : 'text-slate-400'">
              <Check class="w-3.5 h-3.5 text-emerald-500 shrink-0" v-if="req.met" />
              <span class="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" v-else></span>
              <span>{{ req.label }}</span>
            </div>
          </div>
        </div>

        <div class="flex items-start gap-2.5 pt-1">
          <input type="checkbox" id="terms-check" v-model="acceptTerms"
            class="mt-0.5 w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500 cursor-pointer" />
          <label for="terms-check" class="text-xs text-slate-500 cursor-pointer leading-tight">
            Acepto las políticas de uso educativo y privacidad de Throughline.
          </label>
        </div>

        <div class="pt-2">
          <button type="submit" :disabled="loading"
            class="w-full py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl shadow-md shadow-violet-200 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60">
            <UserPlus class="w-4 h-4" />
            <span>{{ loading ? "Creando cuenta..." : "Completar Registro" }}</span>
          </button>
        </div>

        <div class="text-center pt-3 border-t border-slate-100 text-xs text-slate-500">
          ¿Ya tienes una cuenta?
          <NuxtLink to="/login" class="text-violet-600 font-bold hover:text-violet-700 ml-1">
            Iniciar Sesión
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ChevronLeft, Check, UserPlus, BookOpen } from "lucide-vue-next";

definePageMeta({
  layout: false,
});

const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const { loading } = storeToRefs(authStore);

const email = ref("");
const userRole = ref("user");
const password = ref("");
const confirmPassword = ref("");
const acceptTerms = ref(true);

const requirements = computed(() => [
  { label: "Mínimo 8 caracteres", met: password.value.length >= 8 },
  { label: "Al menos un número", met: /\d/.test(password.value) },
  { label: "Una letra mayúscula", met: /[A-Z]/.test(password.value) },
  { label: "Un carácter especial", met: /[@#$%^&*!]/.test(password.value) },
]);

const handleSubmit = async () => {
  if (password.value !== confirmPassword.value) {
    toast.error("Las contraseñas no coinciden.");
    return;
  }

  const result = await authStore.register(
    email.value,
    password.value,
    userRole.value === "user",
  );

  if (result.isSuccess) {
    toast.success(
      result.getMessage ||
      "¡Registro exitoso! Por favor, verifica tu correo electrónico.",
    );
    router.push("/login");
  } else {
    toast.error(
      result.getError?.msg ||
      "Error al registrar. Por favor, intenta nuevamente.",
    );
  }
};
</script>
