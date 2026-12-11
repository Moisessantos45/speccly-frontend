<script setup lang="ts">
import { useToast } from "vue-toastification";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LogIn,
  LogOut,
  MailCheck,
  Moon,
  Sun,
} from "lucide-vue-next";

const props = defineProps<{
  invitationId: string;
}>();

const toast = useToast();
const authStore = useAuthStore();
const spaceStore = useSpaceStore();
const workspaceStore = useWorkspaceStore();
const { authenticated, authData, loading: authLoading } = storeToRefs(authStore);
const { loading: joinLoading } = storeToRefs(spaceStore);

const joinState = ref<"idle" | "success" | "error">("idle");
const feedbackMessage = ref("");
const errorStatus = ref<number | null>(null);

const loginEmail = ref("");
const loginPassword = ref("");

const hasToken = computed(() => props.invitationId.trim().length > 0);

onMounted(() => {
  workspaceStore.initTheme();
});

const handleAcceptInvitation = async () => {
  if (!hasToken.value) return;

  const result = await spaceStore.joinSpace(props.invitationId);
  if (result.isSuccess) {
    joinState.value = "success";
    feedbackMessage.value =
      result.getValue || "Te has unido al espacio correctamente.";
    toast.success(feedbackMessage.value);
  } else {
    joinState.value = "error";
    errorStatus.value = result.getError?.status ?? null;
    feedbackMessage.value =
      result.getError?.msg || "La invitación es inválida o ha expirado.";
    toast.error(feedbackMessage.value);
  }
};

const handleInlineLogin = async () => {
  const result = await authStore.login(loginEmail.value, loginPassword.value);
  if (!result.isSuccess) {
    toast.error(result.getError?.msg || "Error al iniciar sesión.");
    return;
  }

  await authStore.getSession();
  toast.success("Sesión iniciada. Ya puedes aceptar la invitación.");
  joinState.value = "idle";
  errorStatus.value = null;
};

const handleSwitchAccount = async () => {
  await authStore.logout();
  joinState.value = "idle";
  errorStatus.value = null;
  loginEmail.value = "";
  loginPassword.value = "";
};
</script>

<template>
  <div class="flex flex-1 items-center justify-center py-6">
    <div class="ui-modal-card w-full max-w-[440px] p-7 sm:p-8">
        <template v-if="!hasToken">
          <div class="text-center">
            <div
              class="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-tag-red-border bg-tag-red-bg text-tag-red-fg"
            >
              <AlertCircle class="size-6" :stroke-width="1.75" />
            </div>
            <h1 class="text-lg font-semibold tracking-tight text-ink">
              Enlace incompleto
            </h1>
            <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              No se encontró el código de invitación en el enlace. Verifica el correo que recibiste o solicita uno nuevo al dueño del Space.
            </p>
            <NuxtLink to="/" class="ui-btn-primary mt-6 h-10 w-full text-xs">
              Volver al inicio
            </NuxtLink>
          </div>
        </template>

        <template v-else-if="joinState === 'success'">
          <div class="text-center">
            <div
              class="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg"
            >
              <CheckCircle2 class="size-6" :stroke-width="1.75" />
            </div>
            <h1 class="text-lg font-semibold tracking-tight text-ink">
              ¡Bienvenido al Space!
            </h1>
            <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              {{ feedbackMessage }}
            </p>
            <NuxtLink
              to="/spaces"
              class="ui-btn-primary mt-6 h-11 w-full text-xs"
            >
              Ir a Mis Spaces
              <ArrowRight class="size-3.5" :stroke-width="1.75" />
            </NuxtLink>
          </div>
        </template>

        <template v-else-if="!authenticated">
          <div class="mb-6 flex flex-col items-center text-center">
            <div
              class="mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-canvas text-ink"
            >
              <MailCheck class="size-5" :stroke-width="1.75" />
            </div>
            <h1 class="text-lg font-semibold tracking-tight text-ink">
              Invitación a un Space
            </h1>
            <p class="mt-1 text-xs leading-relaxed text-ink-secondary">
              Inicia sesión con el correo al que llegó la invitación para unirte al equipo.
            </p>
          </div>

          <form class="space-y-4" @submit.prevent="handleInlineLogin">
            <MoleculesInputField
              id="invite-login-email"
              v-model="loginEmail"
              label="Correo electrónico"
              required
              type="email"
              inputmode="email"
              placeholder="tu@correo.com"
            />

            <MoleculesInputField
              id="invite-login-password"
              v-model="loginPassword"
              label="Contraseña"
              required
              type="password"
              inputmode="text"
              placeholder="••••••••"
            />

            <button
              type="submit"
              :disabled="authLoading"
              class="ui-btn-primary h-11 w-full text-xs disabled:opacity-60"
            >
              <LogIn class="size-4" :stroke-width="1.75" />
              <span>
                {{ authLoading ? "Ingresando..." : "Iniciar sesión y continuar" }}
              </span>
            </button>

            <div class="border-t border-border-subtle pt-4 text-center text-xs text-ink-secondary">
              ¿No tienes cuenta?
              <NuxtLink to="/register" class="ml-1 font-semibold text-ink hover:underline">
                Crear cuenta
              </NuxtLink>
            </div>
          </form>
        </template>

        <template v-else>
          <div class="flex flex-col items-center text-center">
            <div
              class="mb-4 flex size-12 items-center justify-center rounded-full border"
              :class="
                joinState === 'error'
                  ? 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
                  : 'border-border bg-canvas text-ink'
              "
            >
              <AlertCircle
                v-if="joinState === 'error'"
                class="size-6"
                :stroke-width="1.75"
              />
              <MailCheck v-else class="size-5" :stroke-width="1.75" />
            </div>

            <h1 class="text-lg font-semibold tracking-tight text-ink">
              {{
                joinState === "error"
                  ? "No se pudo completar la unión"
                  : "Tienes una invitación pendiente"
              }}
            </h1>

            <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              {{
                joinState === "error"
                  ? feedbackMessage
                  : "Al aceptar pasarás a ser miembro activo del Space y podrás colaborar con el equipo."
              }}
            </p>

            <div
              class="mt-5 flex w-full items-center justify-between rounded-2xl border border-border bg-canvas px-4 py-3 text-left"
            >
              <div class="min-w-0">
                <p class="text-[10px] font-medium text-ink-muted">
                  Sesión actual
                </p>
                <p class="truncate text-xs font-semibold text-ink">
                  {{ authData?.email || "Usuario autenticado" }}
                </p>
              </div>
              <button
                type="button"
                class="ui-btn-secondary h-7 shrink-0 px-2.5 text-2xs"
                @click="handleSwitchAccount"
              >
                <LogOut class="size-3" :stroke-width="1.75" />
                Cambiar
              </button>
            </div>

            <div class="mt-6 flex w-full flex-col gap-2.5">
              <button
                v-if="errorStatus !== 409"
                type="button"
                :disabled="joinLoading"
                class="ui-btn-primary h-11 w-full text-xs disabled:opacity-60"
                @click="handleAcceptInvitation"
              >
                {{
                  joinLoading
                    ? "Validando invitación..."
                    : joinState === "error"
                      ? "Reintentar"
                      : "Aceptar invitación y unirme"
                }}
              </button>

              <NuxtLink
                to="/spaces"
                class="h-10 w-full text-xs"
                :class="errorStatus === 409 ? 'ui-btn-primary' : 'ui-btn-secondary'"
              >
                Ir a Mis Spaces
                <ArrowRight class="size-3.5" :stroke-width="1.75" />
              </NuxtLink>
            </div>
          </div>
        </template>
      </div>
  </div>
</template>
