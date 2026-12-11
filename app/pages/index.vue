<script setup lang="ts">
import {
  ArrowRight,
  Calendar,
  Check,
  FolderKanban,
  LogIn,
  Moon,
  Sun,
  UserPlus,
  Users,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: false,
});

const toast = useToast();
const authStore = useAuthStore();
const workspaceStore = useWorkspaceStore();
const { authenticated, accountNotVerified, loading } = storeToRefs(authStore);

const authTab = ref<"login" | "register">("login");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");

const features = [
  {
    icon: FolderKanban,
    title: "Spaces, módulos y tareas",
    description: "Divide cada proyecto en módulos claros con estado y responsable.",
  },
  {
    icon: Users,
    title: "Equipos por correo y revisiones",
    description: "Invita colaboradores, asigna entregas y deja feedback directo.",
  },
  {
    icon: Calendar,
    title: "Calendario mensual y diario",
    description: "Visualiza fechas de entrega y horarios del equipo sin ruido.",
  },
];

const requirements = computed(() => [
  { label: "8+ caracteres", met: password.value.length >= 8 },
  { label: "Un número", met: /\d/.test(password.value) },
  { label: "Mayúscula", met: /[A-Z]/.test(password.value) },
  { label: "Carácter especial", met: /[@#$%^&*!]/.test(password.value) },
]);

onMounted(() => {
  workspaceStore.initTheme();
});

const handleLogin = async () => {
  const result = await authStore.login(email.value, password.value);
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "Error al iniciar sesión.");
    return;
  }
  await authStore.getSession();
  toast.success("¡Inicio de sesión exitoso!");
  navigateTo("/spaces");
};

const handleRegister = async () => {
  if (password.value !== confirmPassword.value) {
    toast.error("Las contraseñas no coinciden.");
    return;
  }
  const result = await authStore.register(email.value, password.value);
  if (result.isSuccess) {
    toast.success(
      result.getMessage || "Registro exitoso. Verifica tu correo electrónico.",
    );
    authTab.value = "login";
    password.value = "";
    confirmPassword.value = "";
  } else {
    toast.error(result.getError?.msg || "Error al crear la cuenta.");
  }
};

const resendVerification = () => {
  authStore.forwardEmailVerification(email.value);
};
</script>

<template>
  <div class="flex min-h-screen flex-col bg-canvas text-ink">
    <header
      class="sticky top-0 z-30 flex h-topbar shrink-0 items-center justify-between border-b border-border bg-canvas/95 px-4 backdrop-blur-xs sm:px-8"
    >
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <span
          class="flex size-7 items-center justify-center rounded-full bg-primary text-primary-fg shadow-ui-btn"
        >
          <span class="size-3.5 rounded-full border-2 border-current" />
        </span>
        <span class="text-sm font-semibold tracking-tight text-ink">
          Speccly
        </span>
      </NuxtLink>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-ink"
          :title="workspaceStore.isDark ? 'Modo Claro' : 'Modo Oscuro'"
          @click="workspaceStore.toggleDarkMode()"
        >
          <Sun v-if="workspaceStore.isDark" class="size-4" :stroke-width="1.75" />
          <Moon v-else class="size-4" :stroke-width="1.75" />
        </button>

        <NuxtLink
          v-if="authenticated"
          to="/spaces"
          class="ui-btn-primary h-9 px-4 text-xs"
        >
          Mis Spaces
          <ArrowRight class="size-3.5" :stroke-width="1.75" />
        </NuxtLink>
      </div>
    </header>

    <main class="flex flex-1 items-center px-4 py-10 sm:px-8 lg:py-16">
      <div class="mx-auto grid w-full max-w-[1120px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div class="space-y-8 lg:col-span-7">
          <div class="space-y-3">
            <span
              class="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-2xs font-medium text-ink-secondary"
            >
              Gestión de proyectos simple y clara
            </span>
            <h1 class="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Organiza tus Spaces, módulos y tareas en un solo lugar.
            </h1>
            <p class="max-w-lg text-sm leading-relaxed text-ink-secondary">
              Centraliza el trabajo de tu equipo, asigna tareas, revisa entregas con feedback y controla tu agenda mensual y diaria.
            </p>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              v-for="item in features"
              :key="item.title"
              class="rounded-2xl border border-border bg-surface p-4"
            >
              <component
                :is="item.icon"
                class="size-4 text-ink"
                :stroke-width="1.75"
              />
              <h2 class="mt-3 text-xs font-semibold text-ink">
                {{ item.title }}
              </h2>
              <p class="mt-1 text-2xs leading-relaxed text-ink-secondary">
                {{ item.description }}
              </p>
            </div>
          </div>

          <div class="ui-workspace-card hidden sm:block">
            <div class="flex items-center justify-between border-b border-border-subtle px-5 py-3">
              <div class="flex items-center gap-2">
                <span class="size-2 rounded-full bg-tag-blue-fg" />
                <span class="text-xs font-semibold text-ink">Speccly Platform</span>
              </div>
              <span class="text-2xs text-ink-muted">4 módulos · 12 tareas</span>
            </div>
            <div class="grid grid-cols-3 gap-3 p-4">
              <div class="rounded-event border border-tag-emerald-border bg-tag-emerald-bg p-3 text-tag-emerald-fg">
                <p class="text-[11px] font-semibold">Invitación por correo</p>
                <span class="mt-2 inline-block rounded-full bg-tag-emerald-pill px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                  12:00
                </span>
              </div>
              <div class="rounded-event border border-tag-purple-border bg-tag-purple-bg p-3 text-tag-purple-fg">
                <p class="text-[11px] font-semibold">Revisión y feedback</p>
                <span class="mt-2 inline-block rounded-full bg-tag-purple-pill px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                  14:00
                </span>
              </div>
              <div class="rounded-event border border-tag-teal-border bg-tag-teal-bg p-3 text-tag-teal-fg">
                <p class="text-[11px] font-semibold">Vista diaria y mes</p>
                <span class="mt-2 inline-block rounded-full bg-tag-teal-pill px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                  09:00
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5">
          <div class="ui-modal-card mx-auto w-full max-w-[420px] p-6 sm:p-7">
            <template v-if="authenticated">
              <div class="space-y-4 text-center">
                <h2 class="text-base font-semibold text-ink">
                  Sesión activa
                </h2>
                <p class="text-xs text-ink-secondary">
                  Entra a tus Spaces para continuar con tus proyectos.
                </p>
                <div class="space-y-2 pt-2">
                  <NuxtLink to="/spaces" class="ui-btn-primary h-11 w-full text-xs">
                    Ir a Mis Spaces
                    <ArrowRight class="size-3.5" :stroke-width="1.75" />
                  </NuxtLink>
                  <NuxtLink to="/profile" class="ui-btn-secondary h-10 w-full text-xs">
                    Mi Perfil
                  </NuxtLink>
                </div>
              </div>
            </template>

            <template v-else>
              <div class="mb-5 grid grid-cols-2 rounded-full border border-border bg-canvas p-1">
                <button
                  type="button"
                  class="rounded-full py-1.5 text-xs font-medium transition-all"
                  :class="
                    authTab === 'login'
                      ? 'border border-border bg-surface text-ink shadow-ui-xs'
                      : 'border border-transparent text-ink-secondary hover:text-ink'
                  "
                  @click="authTab = 'login'"
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  class="rounded-full py-1.5 text-xs font-medium transition-all"
                  :class="
                    authTab === 'register'
                      ? 'border border-border bg-surface text-ink shadow-ui-xs'
                      : 'border border-transparent text-ink-secondary hover:text-ink'
                  "
                  @click="authTab = 'register'"
                >
                  Crear cuenta
                </button>
              </div>

              <form
                v-if="authTab === 'login'"
                class="space-y-4"
                @submit.prevent="handleLogin"
              >
                <MoleculesInputField
                  id="home-login-email"
                  v-model="email"
                  label="Correo electrónico"
                  required
                  type="email"
                  inputmode="email"
                  placeholder="tu@correo.com"
                />

                <MoleculesInputField
                  id="home-login-password"
                  v-model="password"
                  label="Contraseña"
                  required
                  type="password"
                  inputmode="text"
                  placeholder="••••••••"
                />

                <div class="flex justify-end">
                  <NuxtLink
                    to="/forgot-password"
                    class="text-xs font-medium text-ink-secondary hover:text-ink"
                  >
                    ¿Olvidaste tu contraseña?
                  </NuxtLink>
                </div>

                <div
                  v-if="accountNotVerified"
                  class="space-y-2 rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg p-3.5 text-xs"
                >
                  <p class="font-semibold text-tag-yellow-fg">
                    Tu cuenta aún no ha sido verificada.
                  </p>
                  <button
                    type="button"
                    class="ui-btn-secondary h-8 px-3 text-2xs font-semibold"
                    @click="resendVerification"
                  >
                    Reenviar verificación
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
              </form>

              <form
                v-else
                class="space-y-4"
                @submit.prevent="handleRegister"
              >
                <MoleculesInputField
                  id="home-reg-email"
                  v-model="email"
                  label="Correo electrónico"
                  required
                  type="email"
                  inputmode="email"
                  placeholder="tu@correo.com"
                />

                <MoleculesInputField
                  id="home-reg-password"
                  v-model="password"
                  label="Contraseña"
                  required
                  type="password"
                  inputmode="text"
                  placeholder="Mínimo 8 caracteres"
                />

                <MoleculesInputField
                  id="home-reg-confirm"
                  v-model="confirmPassword"
                  label="Confirmar contraseña"
                  required
                  type="password"
                  inputmode="text"
                  placeholder="Repite tu contraseña"
                />

                <div class="grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-canvas p-3">
                  <div
                    v-for="req in requirements"
                    :key="req.label"
                    class="flex items-center gap-1.5 text-[11px] font-medium"
                    :class="req.met ? 'text-tag-emerald-fg' : 'text-ink-muted'"
                  >
                    <Check v-if="req.met" class="size-3 shrink-0" :stroke-width="2" />
                    <span v-else class="size-1.5 shrink-0 rounded-full bg-border" />
                    <span>{{ req.label }}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  :disabled="loading"
                  class="ui-btn-primary h-11 w-full text-xs disabled:opacity-60"
                >
                  <UserPlus class="size-4" :stroke-width="1.75" />
                  <span>{{ loading ? "Creando cuenta..." : "Crear cuenta" }}</span>
                </button>
              </form>
            </template>
          </div>
        </div>
      </div>
    </main>

    <footer
      class="flex h-footer shrink-0 items-center justify-center border-t border-border bg-canvas px-4"
    >
      <span class="text-xs font-medium text-ink-muted">
        © 2026 Speccly
      </span>
    </footer>
  </div>
</template>
