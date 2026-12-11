<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-8 text-ink">
    <div class="ui-modal-card w-full max-w-[440px] p-7 sm:p-8">
      <div class="mb-6 flex items-center justify-between">
        <NuxtLink
          to="/login"
          class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-ink"
          title="Volver"
        >
          <ChevronLeft class="size-4" :stroke-width="1.75" />
        </NuxtLink>

        <NuxtLink to="/" class="flex items-center gap-2">
          <span
            class="flex size-7 items-center justify-center rounded-full bg-primary text-primary-fg shadow-ui-btn"
          >
            <span class="size-3.5 rounded-full border-2 border-current" />
          </span>
          <span class="text-sm font-semibold tracking-tight text-ink">Speccly</span>
        </NuxtLink>

        <div class="size-9" />
      </div>

      <div class="mb-6 text-center">
        <h1 class="text-xl font-semibold tracking-tight text-ink">Crear cuenta</h1>
        <p class="mt-1 text-xs text-ink-secondary">
          Empieza a organizar tus Spaces y proyectos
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
          placeholder="Mínimo 8 caracteres"
        />

        <MoleculesInputField
          id="confirmPassword"
          v-model="confirmPassword"
          label="Confirmar contraseña"
          required
          type="password"
          inputmode="text"
          placeholder="Repite tu contraseña"
        />

        <div class="space-y-2 rounded-2xl border border-border bg-canvas p-3.5">
          <p class="text-[11px] font-semibold text-ink-secondary">
            Requisitos de seguridad
          </p>
          <div class="grid grid-cols-2 gap-1.5">
            <div
              v-for="req in requirements"
              :key="req.label"
              class="flex items-center gap-1.5 text-[11px] font-medium"
              :class="req.met ? 'text-tag-emerald-fg' : 'text-ink-muted'"
            >
              <Check v-if="req.met" class="size-3.5 shrink-0" :stroke-width="2" />
              <span v-else class="size-1.5 shrink-0 rounded-full bg-border" />
              <span>{{ req.label }}</span>
            </div>
          </div>
        </div>

        <label
          for="terms-check"
          class="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-snug text-ink-secondary"
        >
          <input
            id="terms-check"
            v-model="acceptTerms"
            type="checkbox"
            class="mt-0.5 size-4 cursor-pointer rounded border-border accent-primary"
          />
          <span>Acepto los términos de uso y privacidad de Speccly.</span>
        </label>

        <button
          type="submit"
          :disabled="loading"
          class="ui-btn-primary h-11 w-full text-xs disabled:opacity-60"
        >
          <UserPlus class="size-4" :stroke-width="1.75" />
          <span>{{ loading ? "Creando cuenta..." : "Crear cuenta" }}</span>
        </button>

        <div class="border-t border-border-subtle pt-4 text-center text-xs text-ink-secondary">
          ¿Ya tienes una cuenta?
          <NuxtLink to="/login" class="ml-1 font-semibold text-ink hover:underline">
            Iniciar sesión
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { Check, ChevronLeft, UserPlus } from "lucide-vue-next";

definePageMeta({
  layout: false,
});

const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const workspaceStore = useWorkspaceStore();
const { loading } = storeToRefs(authStore);

const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const acceptTerms = ref(true);

onMounted(() => {
  workspaceStore.initTheme();
});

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

  const result = await authStore.register(email.value, password.value);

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
