
export const useWorkspaceStore = defineStore("workspace", () => {
  const isDark = ref(false);
  const sidebarCollapsed = ref(false);
  const mobileSidebarOpen = ref(false);
  const globalSearch = ref("");

  const showNewTaskModal = ref(false);
  const newTaskPreset = ref<{
    moduleId?: string;
    dueDate?: string;
    startTime?: string;
  }>({});
  const showNewModuleModal = ref(false);
  const showInviteModal = ref(false);
  const showNewSpaceModal = ref(false);
  const selectedTaskId = ref<string | null>(null);

  const currentUserId = ref("u-1");

  const members = ref<SpaceMember[]>([
    {
      id: "u-1",
      name: "Moisés García",
      email: "moises@speccly.io",
      role: "admin",
      title: "Product Lead & Creador",
      initials: "MG",
      avatarColor: "blue",
      joinedAt: "2026-09-12",
      isOwner: true,
    },
    {
      id: "u-2",
      name: "Camila Torres",
      email: "camila.torres@speccly.io",
      role: "admin",
      title: "Engineering Manager",
      initials: "CT",
      avatarColor: "emerald",
      joinedAt: "2026-09-15",
    },
    {
      id: "u-3",
      name: "Diego Morales",
      email: "diego.morales@speccly.io",
      role: "member",
      title: "Frontend Developer",
      initials: "DM",
      avatarColor: "purple",
      joinedAt: "2026-09-20",
    },
    {
      id: "u-4",
      name: "Valentina Ruiz",
      email: "valentina.ruiz@speccly.io",
      role: "member",
      title: "UI/UX Designer",
      initials: "VR",
      avatarColor: "pink",
      joinedAt: "2026-10-01",
    },
    {
      id: "u-5",
      name: "Mateo Silva",
      email: "mateo.silva@speccly.io",
      role: "member",
      title: "Backend & API",
      initials: "MS",
      avatarColor: "orange",
      joinedAt: "2026-10-14",
    },
    {
      id: "u-6",
      name: "Sofía Mendoza",
      email: "sofia.mendoza@speccly.io",
      role: "member",
      title: "QA & Automation",
      initials: "SM",
      avatarColor: "teal",
      joinedAt: "2026-11-02",
    },
  ]);

  const spaces = ref<WorkspaceSpace[]>([
    {
      id: "sp-1",
      slug: "speccly-platform",
      name: "Speccly Platform",
      description: "Plataforma principal de gestión de proyectos, calendario y revisiones.",
      color: "blue",
      ownerId: "u-1",
      memberIds: ["u-1", "u-2", "u-3", "u-4", "u-5", "u-6"],
      createdAt: "2026-09-12",
    },
    {
      id: "sp-2",
      slug: "lanzamiento-q4",
      name: "Lanzamiento Q4",
      description: "Campaña de producto, landing interactiva y documentación para clientes.",
      color: "emerald",
      ownerId: "u-1",
      memberIds: ["u-1", "u-4", "u-6"],
      createdAt: "2026-10-05",
    },
    {
      id: "sp-3",
      slug: "app-movil-v2",
      name: "App Móvil v2",
      description: "Rediseño de experiencia móvil, notificaciones push y modo offline.",
      color: "purple",
      ownerId: "u-1",
      memberIds: ["u-1", "u-2", "u-3", "u-5"],
      createdAt: "2026-11-01",
    },
  ]);

  const activeSpaceId = ref("sp-1");

  const modules = ref<SpaceModule[]>([
    {
      id: "mod-1",
      spaceId: "sp-1",
      name: "Diseño & Sistema UI",
      description: "Tokens Tailwind v4, modo claro/oscuro, accesibilidad y librería de componentes.",
      color: "purple",
      leadId: "u-4",
      updatedAt: "Hoy, 10:30",
    },
    {
      id: "mod-2",
      spaceId: "sp-1",
      name: "Motor de Calendario",
      description: "Vistas mensual, semanal, diaria y anual con bloques de horario y sincronización.",
      color: "teal",
      leadId: "u-3",
      updatedAt: "Hoy, 09:15",
    },
    {
      id: "mod-3",
      spaceId: "sp-1",
      name: "Permisos & Equipos",
      description: "Invitaciones por correo electrónico, roles de administrador y control por Space.",
      color: "emerald",
      leadId: "u-2",
      updatedAt: "Ayer",
    },
    {
      id: "mod-4",
      spaceId: "sp-1",
      name: "Flujo de Revisión QA",
      description: "Aprobaciones de tareas, feedback estructurado y pruebas end-to-end.",
      color: "orange",
      leadId: "u-6",
      updatedAt: "Hace 2 días",
    },
    {
      id: "mod-5",
      spaceId: "sp-2",
      name: "Sitio Web & Demos",
      description: "Capturas interactivas, guía de inicio rápido y páginas de precios.",
      color: "pink",
      leadId: "u-4",
      updatedAt: "Hoy, 11:00",
    },
    {
      id: "mod-6",
      spaceId: "sp-2",
      name: "Onboarding Clientes",
      description: "Plantillas iniciales de Spaces, emails de bienvenida y tutoriales.",
      color: "sky",
      leadId: "u-1",
      updatedAt: "Ayer",
    },
    {
      id: "mod-7",
      spaceId: "sp-3",
      name: "Sincronización Offline",
      description: "Cola local de tareas y resolución de conflictos en dispositivos móviles.",
      color: "blue",
      leadId: "u-5",
      updatedAt: "Hace 3 días",
    },
  ]);

  const tasks = ref<WorkspaceTask[]>([
    {
      id: "tsk-1",
      spaceId: "sp-1",
      moduleId: "mod-1",
      title: "Sistema de tokens Light & Dark v4",
      description: "Definir variables semánticas en CSS-first con soporte para acento monocromático e índigo.",
      color: "blue",
      status: "approved",
      priority: "high",
      assigneeId: "u-4",
      collaboratorIds: ["u-4", "u-1"],
      dueDate: "2026-12-07",
      startTime: "10:00",
      endTime: "11:30",
      location: "Figma / Design Tokens",
      createdAt: "2026-12-02",
      feedbacks: [
        {
          id: "fb-1",
          authorId: "u-1",
          authorName: "Moisés García",
          authorRole: "admin",
          authorInitials: "MG",
          authorColor: "blue",
          decision: "approved",
          message: "Excelente contraste en modo oscuro y los bordes de 1px se ven súper limpios. Aprobado.",
          createdAt: "07 Dic · 16:40",
        },
      ],
    },
    {
      id: "tsk-2",
      spaceId: "sp-1",
      moduleId: "mod-2",
      title: "Vista diaria con bloques horarios",
      description: "Construir la grilla de 08:00 a 20:00 con tarjetas de colores suaves, avatares y badges de hora.",
      color: "teal",
      status: "in_review",
      priority: "high",
      assigneeId: "u-3",
      collaboratorIds: ["u-3", "u-4", "u-1"],
      dueDate: "2026-12-08",
      startTime: "09:00",
      endTime: "11:30",
      location: "Frontend · Calendar",
      createdAt: "2026-12-04",
      feedbacks: [
        {
          id: "fb-2",
          authorId: "u-3",
          authorName: "Diego Morales",
          authorRole: "member",
          authorInitials: "DM",
          authorColor: "purple",
          decision: "in_review",
          message: "Listo el layout de la vista diaria y mensual. Quedo atento a tu revisión para ajustar espaciados.",
          createdAt: "08 Dic · 11:20",
        },
      ],
    },
    {
      id: "tsk-3",
      spaceId: "sp-1",
      moduleId: "mod-3",
      title: "Invitación de miembros por correo",
      description: "Diseñar modal de invitación por email con selección de rol (Admin/Colaborador) y listado de pendientes.",
      color: "emerald",
      status: "in_review",
      priority: "urgent",
      assigneeId: "u-2",
      collaboratorIds: ["u-2", "u-5"],
      dueDate: "2026-12-08",
      startTime: "12:00",
      endTime: "13:30",
      location: "Módulo Equipo",
      createdAt: "2026-12-05",
      feedbacks: [
        {
          id: "fb-3",
          authorId: "u-2",
          authorName: "Camila Torres",
          authorRole: "admin",
          authorInitials: "CT",
          authorColor: "emerald",
          decision: "in_review",
          message: "Flujo de invitación y estados pendientes terminados. Revisar validación de correos duplicados.",
          createdAt: "08 Dic · 13:10",
        },
      ],
    },
    {
      id: "tsk-4",
      spaceId: "sp-1",
      moduleId: "mod-4",
      title: "Panel de feedback y aprobaciones",
      description: "Permitir al administrador revisar cualquier tarea del Space, aprobar o pedir cambios con notas.",
      color: "purple",
      status: "in_progress",
      priority: "high",
      assigneeId: "u-1",
      collaboratorIds: ["u-1", "u-3", "u-6"],
      dueDate: "2026-12-08",
      startTime: "14:00",
      endTime: "16:00",
      location: "Drawer de Revisión",
      createdAt: "2026-12-05",
      feedbacks: [],
    },
    {
      id: "tsk-5",
      spaceId: "sp-1",
      moduleId: "mod-1",
      title: "Refinar modal flotante de Nueva Tarea",
      description: "Alinear inputs tipo pill, selector de color con dot indicador y botones de fecha/hora en 2 columnas.",
      color: "pink",
      status: "changes_requested",
      priority: "medium",
      assigneeId: "u-4",
      collaboratorIds: ["u-4", "u-3"],
      dueDate: "2026-12-09",
      startTime: "11:00",
      endTime: "12:30",
      location: "UI Components",
      createdAt: "2026-12-04",
      feedbacks: [
        {
          id: "fb-4",
          authorId: "u-1",
          authorName: "Moisés García",
          authorRole: "admin",
          authorInitials: "MG",
          authorColor: "blue",
          decision: "changes_requested",
          message: "Por favor agrega el selector de colaborador asignado y el módulo dentro del modal para no salir de la pantalla.",
          createdAt: "08 Dic · 09:45",
        },
      ],
    },
    {
      id: "tsk-6",
      spaceId: "sp-1",
      moduleId: "mod-3",
      title: "Filtros por colaborador y estado",
      description: "Implementar barra de filtros para el admin: Todas, Mías, por usuario del Space y por estado.",
      color: "orange",
      status: "in_progress",
      priority: "high",
      assigneeId: "u-5",
      collaboratorIds: ["u-5", "u-1"],
      dueDate: "2026-12-09",
      startTime: "15:00",
      endTime: "16:30",
      location: "Vista Tareas",
      createdAt: "2026-12-06",
      feedbacks: [],
    },
    {
      id: "tsk-7",
      spaceId: "sp-1",
      moduleId: "mod-2",
      title: "Indicadores de eventos en vista mensual",
      description: "Mostrar puntos de color semántico con hora alineada a la derecha y contador de eventos extra.",
      color: "sky",
      status: "todo",
      priority: "medium",
      assigneeId: "u-3",
      collaboratorIds: ["u-3"],
      dueDate: "2026-12-10",
      startTime: "10:00",
      endTime: "11:30",
      location: "Calendar · Month",
      createdAt: "2026-12-06",
      feedbacks: [],
    },
    {
      id: "tsk-8",
      spaceId: "sp-1",
      moduleId: "mod-4",
      title: "Pruebas de contraste modo oscuro",
      description: "Verificar legibilidad WCAG AA en las 11 paletas semánticas de tarjetas y badges.",
      color: "red",
      status: "in_review",
      priority: "medium",
      assigneeId: "u-6",
      collaboratorIds: ["u-6", "u-4"],
      dueDate: "2026-12-10",
      startTime: "14:00",
      endTime: "15:30",
      location: "QA Accessibility",
      createdAt: "2026-12-06",
      feedbacks: [
        {
          id: "fb-5",
          authorId: "u-6",
          authorName: "Sofía Mendoza",
          authorRole: "member",
          authorInitials: "SM",
          authorColor: "teal",
          decision: "in_review",
          message: "Verifiqué las 11 paletas en Dark y Light. Todas pasan contraste >= 4.5:1 en títulos y pills.",
          createdAt: "08 Dic · 15:05",
        },
      ],
    },
    {
      id: "tsk-9",
      spaceId: "sp-1",
      moduleId: "mod-1",
      title: "Animación suave de cambio de Space",
      description: "Transición sutil al alternar entre Spaces desde el selector superior del sidebar.",
      color: "fuchsia",
      status: "todo",
      priority: "low",
      assigneeId: "u-4",
      collaboratorIds: ["u-4"],
      dueDate: "2026-12-11",
      startTime: "09:30",
      endTime: "10:30",
      location: "Navigation",
      createdAt: "2026-12-07",
      feedbacks: [],
    },
    {
      id: "tsk-10",
      spaceId: "sp-1",
      moduleId: "mod-3",
      title: "Auditoría de roles del administrador",
      description: "Definir permisos para que solo el admin pueda reasignar tareas y emitir aprobaciones oficiales.",
      color: "lime",
      status: "approved",
      priority: "medium",
      assigneeId: "u-2",
      collaboratorIds: ["u-2", "u-1"],
      dueDate: "2026-12-11",
      startTime: "16:00",
      endTime: "17:00",
      location: "Security",
      createdAt: "2026-12-03",
      feedbacks: [
        {
          id: "fb-6",
          authorId: "u-1",
          authorName: "Moisés García",
          authorRole: "admin",
          authorInitials: "MG",
          authorColor: "blue",
          decision: "approved",
          message: "Matriz de roles aprobada para la v1.",
          createdAt: "06 Dic · 18:00",
        },
      ],
    },
    {
      id: "tsk-11",
      spaceId: "sp-1",
      moduleId: "mod-2",
      title: "Sincronización de zona horaria local",
      description: "Asegurar formato de 24h tabular en todas las tarjetas y resúmenes del calendario.",
      color: "yellow",
      status: "todo",
      priority: "low",
      assigneeId: "u-5",
      collaboratorIds: ["u-5", "u-6"],
      dueDate: "2026-12-12",
      startTime: "10:00",
      endTime: "11:00",
      location: "Calendar Core",
      createdAt: "2026-12-07",
      feedbacks: [],
    },
    {
      id: "tsk-12",
      spaceId: "sp-1",
      moduleId: "mod-4",
      title: "Demo semanal con equipo de producto",
      description: "Revisar avances del sprint, cerrar tareas en revisión y planear siguiente módulo.",
      color: "emerald",
      status: "in_progress",
      priority: "medium",
      assigneeId: "u-1",
      collaboratorIds: ["u-1", "u-2", "u-3", "u-4", "u-5"],
      dueDate: "2026-12-15",
      startTime: "10:00",
      endTime: "11:30",
      location: "Sala Virtual",
      createdAt: "2026-12-08",
      feedbacks: [],
    },
    {
      id: "tsk-13",
      spaceId: "sp-2",
      moduleId: "mod-5",
      title: "Hero interactivo de la landing",
      description: "Preview animado del calendario y flujo de revisión de tareas.",
      color: "pink",
      status: "in_review",
      priority: "high",
      assigneeId: "u-4",
      collaboratorIds: ["u-4", "u-1"],
      dueDate: "2026-12-08",
      startTime: "10:00",
      endTime: "12:00",
      location: "Marketing",
      createdAt: "2026-12-05",
      feedbacks: [],
    },
    {
      id: "tsk-14",
      spaceId: "sp-2",
      moduleId: "mod-6",
      title: "Secuencia de correos de bienvenida",
      description: "Plantillas para invitar equipos al nuevo Space.",
      color: "sky",
      status: "in_progress",
      priority: "medium",
      assigneeId: "u-6",
      collaboratorIds: ["u-6"],
      dueDate: "2026-12-09",
      startTime: "14:00",
      endTime: "15:30",
      location: "CRM",
      createdAt: "2026-12-06",
      feedbacks: [],
    },
    {
      id: "tsk-15",
      spaceId: "sp-3",
      moduleId: "mod-7",
      title: "Cache local de tareas en IndexedDB",
      description: "Guardar cambios offline y sincronizar al recuperar conexión.",
      color: "blue",
      status: "in_progress",
      priority: "high",
      assigneeId: "u-5",
      collaboratorIds: ["u-5", "u-3"],
      dueDate: "2026-12-08",
      startTime: "11:00",
      endTime: "13:00",
      location: "Mobile Core",
      createdAt: "2026-12-06",
      feedbacks: [],
    },
  ]);

  const invitations = ref<SpaceInvitation[]>([
    {
      id: "inv-1",
      spaceId: "sp-1",
      email: "andres.vega@studio.dev",
      role: "member",
      note: "Te invitamos a colaborar en el módulo de Diseño & Sistema UI.",
      sentAt: "Hoy, 09:30",
      status: "pending",
    },
    {
      id: "inv-2",
      spaceId: "sp-1",
      email: "lucia.fernandez@speccly.io",
      role: "admin",
      note: "Acceso de revisión y gestión de entregas del Space.",
      sentAt: "Ayer, 17:15",
      status: "pending",
    },
  ]);

  const currentUser = computed(
    () => members.value.find((m) => m.id === currentUserId.value) ?? members.value[0]!
  );

  const activeSpace = computed(
    () => spaces.value.find((s) => s.id === activeSpaceId.value) ?? spaces.value[0]!
  );

  const isCurrentUserAdmin = computed(
    () => currentUser.value.role === "admin" || activeSpace.value.ownerId === currentUser.value.id
  );

  const activeSpaceMembers = computed(() =>
    members.value.filter((m) => activeSpace.value.memberIds.includes(m.id))
  );

  const activeSpaceModules = computed(() =>
    modules.value.filter((m) => m.spaceId === activeSpace.value.id)
  );

  const activeSpaceTasks = computed(() =>
    tasks.value.filter((t) => t.spaceId === activeSpace.value.id)
  );

  const activeSpaceInvitations = computed(() =>
    invitations.value.filter(
      (i) => i.spaceId === activeSpace.value.id && i.status === "pending"
    )
  );

  const pendingReviewCount = computed(
    () =>
      activeSpaceTasks.value.filter(
        (t) => t.status === "in_review" || t.status === "changes_requested"
      ).length
  );

  const selectedTask = computed(
    () => tasks.value.find((t) => t.id === selectedTaskId.value) ?? null
  );

  function getMemberById(id: string) {
    return members.value.find((m) => m.id === id);
  }

  function getModuleById(id: string) {
    return modules.value.find((m) => m.id === id);
  }

  function getTasksByModule(moduleId: string) {
    return activeSpaceTasks.value.filter((t) => t.moduleId === moduleId);
  }

  function getModuleProgress(moduleId: string) {
    const list = getTasksByModule(moduleId);
    if (!list.length) return 0;
    const done = list.filter((t) => t.status === "approved").length;
    return Math.round((done / list.length) * 100);
  }

  function applyThemeToDocument() {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", isDark.value);
    document.documentElement.removeAttribute("data-accent");
  }

  function initTheme() {
    if (typeof window === "undefined") return;
    const savedDark = localStorage.getItem("speccly-dark");
    if (savedDark !== null) isDark.value = savedDark === "true";
    localStorage.removeItem("speccly-accent");
    applyThemeToDocument();
  }

  function toggleDarkMode() {
    isDark.value = !isDark.value;
    if (typeof window !== "undefined") {
      localStorage.setItem("speccly-dark", String(isDark.value));
    }
    applyThemeToDocument();
  }

  function openNewTaskModal(preset?: {
    moduleId?: string;
    dueDate?: string;
    startTime?: string;
  }) {
    newTaskPreset.value = preset ?? {};
    showNewTaskModal.value = true;
  }

  function openTaskDetail(taskId: string) {
    selectedTaskId.value = taskId;
  }

  function closeTaskDetail() {
    selectedTaskId.value = null;
  }

  function slugify(value: string) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `space-${Date.now()}`;
  }

  function selectSpace(spaceId: string) {
    activeSpaceId.value = spaceId;
    selectedTaskId.value = null;
  }

  function selectSpaceBySlug(slugOrId: string) {
    const found = spaces.value.find(
      (s) => s.slug === slugOrId || s.id === slugOrId
    );
    if (found) {
      activeSpaceId.value = found.id;
      selectedTaskId.value = null;
      return found;
    }
    return null;
  }

  function createSpace(payload: {
    name: string;
    description: string;
    color: TagColor;
  }) {
    const id = `sp-${Date.now()}`;
    const baseSlug = slugify(payload.name.trim());
    const exists = spaces.value.some((s) => s.slug === baseSlug);
    const slug = exists ? `${baseSlug}-${spaces.value.length + 1}` : baseSlug;
    const newSpace: WorkspaceSpace = {
      id,
      slug,
      name: payload.name.trim(),
      description: payload.description.trim() || "Espacio de trabajo colaborativo.",
      color: payload.color,
      ownerId: currentUser.value.id,
      memberIds: [currentUser.value.id],
      createdAt: "2026-12-08",
    };
    spaces.value.push(newSpace);
    activeSpaceId.value = id;
    showNewSpaceModal.value = false;
    return newSpace;
  }

  function createModule(payload: {
    name: string;
    description: string;
    color: TagColor;
    leadId: string;
  }) {
    modules.value.unshift({
      id: `mod-${Date.now()}`,
      spaceId: activeSpace.value.id,
      name: payload.name.trim(),
      description: payload.description.trim() || "Módulo operativo del Space.",
      color: payload.color,
      leadId: payload.leadId || currentUser.value.id,
      updatedAt: "Ahora mismo",
    });
    showNewModuleModal.value = false;
  }

  function createTask(payload: {
    title: string;
    description: string;
    moduleId: string;
    color: TagColor;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeId: string;
    dueDate: string;
    startTime: string;
    endTime: string;
    location?: string;
  }) {
    const assignee = payload.assigneeId || currentUser.value.id;
    const task: WorkspaceTask = {
      id: `tsk-${Date.now()}`,
      spaceId: activeSpace.value.id,
      moduleId: payload.moduleId || activeSpaceModules.value[0]?.id || "",
      title: payload.title.trim(),
      description: payload.description.trim(),
      color: payload.color,
      status: payload.status,
      priority: payload.priority,
      assigneeId: assignee,
      collaboratorIds: Array.from(new Set([assignee, currentUser.value.id])),
      dueDate: payload.dueDate || "2026-12-08",
      startTime: payload.startTime || "10:00",
      endTime: payload.endTime || "11:00",
      location: payload.location?.trim(),
      feedbacks: [],
      createdAt: "2026-12-08",
    };
    tasks.value.unshift(task);
    showNewTaskModal.value = false;
    return task;
  }

  function updateTaskContent(
    taskId: string,
    payload: { title: string; description: string },
  ) {
    const task = tasks.value.find((t) => t.id === taskId);
    if (!task) return;
    task.title = payload.title.trim() || task.title;
    task.description = payload.description;
  }

  function updateTaskStatus(taskId: string, status: TaskStatus) {
    const task = tasks.value.find((t) => t.id === taskId);
    if (task) task.status = status;
  }

  function updateTaskAssignee(taskId: string, assigneeId: string) {
    const task = tasks.value.find((t) => t.id === taskId);
    if (task) {
      task.assigneeId = assigneeId;
      if (!task.collaboratorIds.includes(assigneeId)) {
        task.collaboratorIds.push(assigneeId);
      }
    }
  }

  function addTaskReviewFeedback(
    taskId: string,
    payload: { decision: ReviewDecision; message: string }
  ) {
    const task = tasks.value.find((t) => t.id === taskId);
    if (!task) return;

    const user = currentUser.value;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");

    task.feedbacks.push({
      id: `fb-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      authorInitials: user.initials,
      authorColor: user.avatarColor,
      decision: payload.decision,
      message: payload.message.trim(),
      createdAt: `Hoy · ${hh}:${mm}`,
    });

    if (payload.decision === "approved") task.status = "approved";
    if (payload.decision === "changes_requested") task.status = "changes_requested";
    if (payload.decision === "in_review") task.status = "in_review";
  }

  function inviteMemberByEmail(payload: {
    email: string;
    role: MemberRole;
    note?: string;
  }) {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!cleanEmail) return;
    invitations.value.unshift({
      id: `inv-${Date.now()}`,
      spaceId: activeSpace.value.id,
      email: cleanEmail,
      role: payload.role,
      note: payload.note?.trim(),
      sentAt: "Ahora mismo",
      status: "pending",
    });
    showInviteModal.value = false;
  }

  function acceptInvitationMock(invitationId: string) {
    const inv = invitations.value.find((i) => i.id === invitationId);
    if (!inv) return;
    inv.status = "accepted";

    let existing = members.value.find((m) => m.email.toLowerCase() === inv.email.toLowerCase());
    if (!existing) {
      const localPart = inv.email.split("@")[0] ?? "Nuevo";
      const displayName = localPart
        .split(/[._-]/)
        .filter(Boolean)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(" ");
      const initials = displayName
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "U")
        .join("");

      const palette: TagColor[] = ["teal", "sky", "purple", "pink", "orange", "emerald"];
      existing = {
        id: `u-${Date.now()}`,
        name: displayName || inv.email,
        email: inv.email,
        role: inv.role,
        title: inv.role === "admin" ? "Administrador del Space" : "Colaborador",
        initials: initials || "US",
        avatarColor: palette[members.value.length % palette.length]!,
        joinedAt: "2026-12-08",
      };
      members.value.push(existing);
    }

    const sp = spaces.value.find((s) => s.id === inv.spaceId);
    if (sp && !sp.memberIds.includes(existing.id)) {
      sp.memberIds.push(existing.id);
    }
  }

  function cancelInvitation(invitationId: string) {
    invitations.value = invitations.value.filter((i) => i.id !== invitationId);
  }

  function toggleMemberRole(memberId: string) {
    const member = members.value.find((m) => m.id === memberId);
    if (!member || member.isOwner) return;
    member.role = member.role === "admin" ? "member" : "admin";
  }

  function removeMemberFromSpace(memberId: string) {
    if (memberId === activeSpace.value.ownerId) return;
    activeSpace.value.memberIds = activeSpace.value.memberIds.filter(
      (id) => id !== memberId
    );
  }

  return {
    isDark,
    sidebarCollapsed,
    mobileSidebarOpen,
    globalSearch,
    showNewTaskModal,
    newTaskPreset,
    showNewModuleModal,
    showInviteModal,
    showNewSpaceModal,
    selectedTaskId,

    currentUserId,
    members,
    spaces,
    activeSpaceId,
    modules,
    tasks,
    invitations,

    currentUser,
    activeSpace,
    isCurrentUserAdmin,
    activeSpaceMembers,
    activeSpaceModules,
    activeSpaceTasks,
    activeSpaceInvitations,
    pendingReviewCount,
    selectedTask,

    getMemberById,
    getModuleById,
    getTasksByModule,
    getModuleProgress,
    initTheme,
    toggleDarkMode,
    openNewTaskModal,
    openTaskDetail,
    closeTaskDetail,
    selectSpace,
    selectSpaceBySlug,
    createSpace,
    createModule,
    createTask,
    updateTaskContent,
    updateTaskStatus,
    updateTaskAssignee,
    addTaskReviewFeedback,
    inviteMemberByEmail,
    acceptInvitationMock,
    cancelInvitation,
    toggleMemberRole,
    removeMemberFromSpace,
  };
});
