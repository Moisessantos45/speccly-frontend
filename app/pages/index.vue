<template>
  <div class="flex flex-1 flex-col justify-center py-8 sm:py-14">
    <div class="mx-auto w-full max-w-4xl space-y-14">
      <section class="max-w-2xl space-y-5">
        <p class="text-xs font-medium text-ink-muted">
          Speccly · Gestión de proyectos
        </p>

        <h1
          class="text-3xl font-semibold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]"
        >
          Organiza proyectos, módulos y entregas sin ruido.
        </h1>

        <p class="max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          Divide tu trabajo por Spaces y módulos, asigna tareas individuales o
          colaborativas en Markdown, revisa entregas con feedback directo y
          consulta tu calendario por día, semana o mes.
        </p>

        <div class="flex flex-wrap items-center gap-3 pt-2">
          <template v-if="authenticated">
            <NuxtLink to="/spaces" class="ui-btn-primary h-10 px-5 text-xs">
              Ir a Mis Spaces
              <ArrowRight class="size-3.5" :stroke-width="1.75" />
            </NuxtLink>
            <NuxtLink to="/profile" class="ui-btn-secondary h-10 px-5 text-xs">
              Mi Perfil
            </NuxtLink>
          </template>
          <template v-else>
            <NuxtLink to="/register" class="ui-btn-primary h-10 px-5 text-xs">
              Crear cuenta
              <ArrowRight class="size-3.5" :stroke-width="1.75" />
            </NuxtLink>
            <NuxtLink to="/login" class="ui-btn-secondary h-10 px-5 text-xs">
              Iniciar sesión
            </NuxtLink>
          </template>
        </div>
      </section>

      <section
        class="grid grid-cols-1 gap-8 border-t border-border pt-10 sm:grid-cols-3"
      >
        <div v-for="item in features" :key="item.title" class="space-y-2">
          <div class="flex items-center gap-2 text-ink">
            <component :is="item.icon" class="size-4 shrink-0" :stroke-width="1.75" />
            <h2 class="text-sm font-semibold">
              {{ item.title }}
            </h2>
          </div>
          <p class="text-xs leading-relaxed text-ink-secondary">
            {{ item.description }}
          </p>
        </div>
      </section>

      <section class="border-t border-border pt-10">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Cómo funciona
        </h2>

        <div class="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div
            v-for="(step, idx) in workflowSteps"
            :key="step.title"
            class="space-y-1.5"
          >
            <span class="text-xs font-semibold tabular-nums text-ink-muted">
              0{{ idx + 1 }}
            </span>
            <h3 class="text-sm font-semibold text-ink">
              {{ step.title }}
            </h3>
            <p class="text-xs leading-relaxed text-ink-secondary">
              {{ step.description }}
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowRight,
  Calendar,
  FileText,
  FolderKanban,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});

const authStore = useAuthStore();
const workspaceStore = useWorkspaceStore();
const { authenticated } = storeToRefs(authStore);

const features = [
  {
    icon: FolderKanban,
    title: "Spaces y módulos",
    description:
      "Separa cada proyecto o materia en módulos claros con seguimiento de avance automático.",
  },
  {
    icon: FileText,
    title: "Entregas en Markdown y revisión",
    description:
      "Asigna entregas individuales o en equipo, revisa avances y deja comentarios puntuales.",
  },
  {
    icon: Calendar,
    title: "Calendario claro",
    description:
      "Visualiza fechas límite por día, semana o mes filtrando por módulo, estado o asignado.",
  },
];

const workflowSteps = [
  {
    title: "Crea tu Space e invita al equipo",
    description:
      "Agrega colaboradores por correo y define su rol con permisos claros dentro del espacio.",
  },
  {
    title: "Organiza módulos y asigna tareas",
    description:
      "Define entregas individuales o colaborativas con fecha límite y flujo de revisión.",
  },
  {
    title: "Revisa y da seguimiento",
    description:
      "Aprueba entregables, solicita ajustes con comentarios y consulta todo desde el dashboard.",
  },
];

onMounted(() => {
  workspaceStore.initTheme();
});
</script>
