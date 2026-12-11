<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">Perfil de Estudiante</h1>
        <p class="text-xs text-slate-500 mt-1">
          Información académica personal y métricas de progreso en evaluaciones
        </p>
      </div>
      <span class="px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-100">
        Estudiante Activo
      </span>
    </div>

    <div class="flex flex-col items-center p-6 sm:p-8 bg-white border border-slate-100 rounded-3xl shadow-xs">
      <div class="relative">
        <div class="w-24 h-24 rounded-full bg-slate-50 border-2 border-violet-500 flex items-center justify-center text-slate-400 overflow-hidden shadow-sm">
          <UserIcon v-if="!dataForm.avatarURL?.trim()" class="w-12 h-12 text-slate-300" />
          <img v-else :src="dataForm.avatarURL" alt="Avatar" class="w-full h-full object-cover" />
        </div>
        <label
          class="absolute bottom-0 right-0 p-2 rounded-full bg-violet-600 text-white shadow-md hover:scale-110 transition cursor-pointer"
          :class="{
            'opacity-50 pointer-events-none cursor-not-allowed': uploadingAvatar || dataForm?.id === undefined,
          }"
          :title="dataForm?.id === undefined ? 'Completa tu perfil para subir una foto' : 'Cambiar foto de perfil'"
        >
          <Camera class="w-4 h-4" />
          <input
            type="file"
            accept="image/*"
            class="hidden"
            :disabled="uploadingAvatar || dataForm?.id === undefined"
            @change="handleAvatarChange"
          />
        </label>
      </div>

      <h2 class="text-lg font-bold text-slate-900 mt-4">
        {{ dataForm?.firstName || "Estudiante" }} {{ dataForm?.lastName || "" }}
      </h2>
      <p class="text-xs text-slate-500 mt-0.5">
        {{ authData?.email || "correo@throughline.edu" }}
      </p>
     
    </div>

    <form @submit.prevent="handleClick" class="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
      <div class="border-b border-slate-100 pb-3 mb-4">
        <h2 class="text-sm font-bold text-slate-900">Datos Personales del Estudiante</h2>
        <p class="text-xs text-slate-400">Actualiza tu nombre y apellidos registrados en el sistema</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MoleculesInputField
          label="Nombre"
          id="name"
          required
          type="text"
          inputmode="text"
          v-model="dataForm.firstName"
          placeholder="Nombre"
        />

        <MoleculesInputField
          label="Apellido"
          id="lastName"
          required
          type="text"
          inputmode="text"
          v-model="dataForm.lastName"
          placeholder="Apellido"
        />
      </div>

      <div class="pt-4 flex justify-end">
        <button
          type="submit"
          class="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-violet-200 transition-all cursor-pointer disabled:opacity-60"
          :disabled="loading"
        >
          Guardar Cambios
        </button>
      </div>
    </form>

    <form @submit.prevent="handleUpdatePassword" class="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
      <div class="border-b border-slate-100 pb-3 mb-4">
        <h2 class="text-sm font-bold text-slate-900">Seguridad de la Cuenta</h2>
        <p class="text-xs text-slate-400">Cambia tu contraseña de acceso institucional</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MoleculesInputField
          label="Contraseña Actual"
          id="currentPassword"
          required
          type="password"
          inputmode="text"
          v-model="currentPassword"
          placeholder="Contraseña actual"
        />

        <MoleculesInputField
          label="Nueva Contraseña"
          id="newPassword"
          required
          type="password"
          inputmode="text"
          v-model="newPassword"
          placeholder="Nueva contraseña segura"
        />
      </div>

      <div class="pt-4 flex justify-end">
        <button
          type="submit"
          class="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-60"
          :disabled="passwordLoading"
        >
          Actualizar Contraseña
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { User as UserIcon, Camera } from "lucide-vue-next";

definePageMeta({
  layout: "default",
  requiresAuth: true,
  roles: [4],
});

const toast = useToast();
const userStore = useUserStore();
const authStore = useAuthStore();
const { dataForm, loading } = storeToRefs(userStore);
const { authData } = storeToRefs(authStore);

const currentPassword = ref("");
const newPassword = ref("");
const passwordLoading = ref(false);
const uploadingAvatar = ref(false);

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
    result = await userStore.create();
  } else {
    result = await userStore.update();
  }

  if (result?.isSuccess) {
    toast.success("Información del perfil actualizada correctamente.");
  } else {
    toast.error(
      result?.getError?.msg || "Error al actualizar la información del usuario."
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
    newPassword.value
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
</script>