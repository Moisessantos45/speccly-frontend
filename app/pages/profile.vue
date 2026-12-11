<template>
  <section class="ui-workspace-card mx-auto w-full lg:w-9/12">
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
    >
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="goBack"
          class="ui-btn-secondary size-8 p-0 text-ink-secondary hover:text-ink"
          title="Volver a Mis Spaces"
        >
          <ArrowLeft class="size-4" :stroke-width="1.75" />
        </button>
        <h1 class="text-base font-semibold tracking-tight text-ink">
          Mi Perfil
        </h1>
      </div>

      <button
        type="button"
        class="ui-btn-secondary h-8 px-3.5 text-xs"
        @click="handleLogout"
      >
        <LogOut class="size-3.5" :stroke-width="1.75" />
        Cerrar sesión
      </button>
    </div>

    <div class="space-y-6 p-6">
      <div
        class="flex flex-col items-center rounded-2xl border border-border bg-canvas p-6 text-center"
      >
        <div class="relative">
          <div
            class="flex size-24 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-ink-muted"
          >
            <UserIcon
              v-if="!dataForm.avatarURL?.trim()"
              class="size-10 text-ink-muted"
              :stroke-width="1.5"
            />
            <img
              v-else
              :src="dataForm.avatarURL"
              alt="Avatar"
              class="size-full object-cover"
            />
          </div>

          <label
            class="ui-btn-primary absolute bottom-0 right-0 size-8 p-0"
            :class="{
              'pointer-events-none cursor-not-allowed opacity-50':
                uploadingAvatar || dataForm?.id === undefined,
            }"
            :title="
              dataForm?.id === undefined
                ? 'Completa tu perfil para subir una foto'
                : 'Cambiar foto de perfil'
            "
          >
            <Camera class="size-3.5" :stroke-width="1.75" />
            <input
              type="file"
              accept="image/*"
              class="hidden"
              :disabled="uploadingAvatar || dataForm?.id === undefined"
              @change="handleAvatarChange"
            />
          </label>
        </div>

        <h2 class="mt-4 text-sm font-semibold text-ink">
          {{ dataForm?.firstName || "Usuario" }} {{ dataForm?.lastName || "" }}
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          {{ authData?.email || "sin-correo@speccly.io" }}
        </p>
      </div>

      <form
        class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
        @submit.prevent="handleClick"
      >
        <div class="border-b border-border-subtle pb-3">
          <h2 class="text-sm font-semibold text-ink">Datos personales</h2>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MoleculesInputField
            id="name"
            v-model="dataForm.firstName"
            label="Nombre"
            required
            type="text"
            inputmode="text"
            placeholder="Nombre"
          />

          <MoleculesInputField
            id="lastName"
            v-model="dataForm.lastName"
            label="Apellido"
            required
            type="text"
            inputmode="text"
            placeholder="Apellido"
          />
        </div>

        <div class="flex justify-end pt-2">
          <button
            type="submit"
            class="ui-btn-primary h-9 px-5 text-xs disabled:opacity-60"
            :disabled="loading"
          >
            Guardar cambios
          </button>
        </div>
      </form>

      <form
        class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
        @submit.prevent="handleUpdatePassword"
      >
        <div class="border-b border-border-subtle pb-3">
          <h2 class="text-sm font-semibold text-ink">Seguridad</h2>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MoleculesInputField
            id="currentPassword"
            v-model="currentPassword"
            label="Contraseña actual"
            required
            type="password"
            inputmode="text"
            placeholder="Contraseña actual"
          />

          <MoleculesInputField
            id="newPassword"
            v-model="newPassword"
            label="Nueva contraseña"
            required
            type="password"
            inputmode="text"
            placeholder="Nueva contraseña"
          />
        </div>

        <div class="flex justify-end pt-2">
          <button
            type="submit"
            class="ui-btn-primary h-9 px-5 text-xs disabled:opacity-60"
            :disabled="passwordLoading"
          >
            Actualizar contraseña
          </button>
        </div>
      </form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowLeft, Camera, LogOut, User as UserIcon } from "lucide-vue-next";

definePageMeta({
  layout: "default",
  requiresAuth: true,
});

const toast = useToast();
const router = useRouter();
const userStore = useUserStore();
const authStore = useAuthStore();
const { dataForm, loading } = storeToRefs(userStore);
const { authData } = storeToRefs(authStore);

const currentPassword = ref("");
const newPassword = ref("");
const passwordLoading = ref(false);
const uploadingAvatar = ref(false);

const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push("/home");
  }
};

const handleAvatarChange = async (event: Event) => {
  if (!(event.target instanceof HTMLInputElement)) return;
  const target = event.target;
  const file = target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Por favor, selecciona un archivo de imagen válido.");
    return;
  }

  const maxSize = 2 * 1024 * 1024;
  if (file.size > maxSize) {
    toast.error("La imagen no debe superar los 2MB.");
    return;
  }

  uploadingAvatar.value = true;
  const result = await userStore.uploadAvatar(file);
  uploadingAvatar.value = false;

  if (result.isSuccess) {
    toast.success("Avatar actualizado correctamente.");
  } else {
    toast.error(result.getError?.msg || "Error al subir el avatar.");
  }
};

const handleClick = async () => {
  let result = null;

  if (dataForm.value?.id === undefined) {
    console.log("Entro al create");
    result = await userStore.create();
  } else {
    result = await userStore.update();
  }

  if (result?.isSuccess) {
    toast.success("Información del perfil actualizada correctamente.");
  } else {
    toast.error(
      result?.getError?.msg ||
        "Error al actualizar la información del usuario.",
    );
  }
};

const handleUpdatePassword = async () => {
  if (!currentPassword.value.trim() || !newPassword.value.trim()) {
    toast.error("Debes completar la contraseña actual y la nueva contraseña.");
    return;
  }

  passwordLoading.value = true;
  const result = await authStore.updatePassword(
    currentPassword.value,
    newPassword.value,
  );
  passwordLoading.value = false;

  if (result.isSuccess) {
    toast.success("Contraseña actualizada correctamente.");
    currentPassword.value = "";
    newPassword.value = "";
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar la contraseña.");
  }
};

const handleLogout = async () => {
  await authStore.logout();
  navigateTo("/");
};
</script>
