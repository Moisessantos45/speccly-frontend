export const useTaskStore = defineStore("task", () => {
  const { exec, loading } = useApiResult();
  const paginated = reactive<TaskPagination>(
    structuredClone(initialTaskPagination),
  );
  const executionModes = ref<BaseDropdownOption[]>([]);
  const submissionStatuses = ref<BaseDropdownOption[]>([]);
  const tasksList = ref<TaskListItem[]>([]);
  const calendarItems = ref<CalendarTaskItem[]>([]);
  const calendarTotal = ref(0);
  const calendarRange = ref({ startDate: "", endDate: "" });
  const currentTask = ref<TaskDetail | null>(null);
  const commentsList = ref<SubmissionComment[]>([]);
  const formData = reactive<FormTask>(structuredClone(initialFormTask));

  const resetFormData = () => {
    Object.assign(formData, structuredClone(initialFormTask));
  };

  const resetPagination = () => {
    Object.assign(paginated, structuredClone(initialTaskPagination));
  };

  const resetCalendar = () => {
    calendarItems.value = [];
    calendarTotal.value = 0;
    calendarRange.value = { startDate: "", endDate: "" };
  };

  const assignFormFromTask = (task: TaskDetail) => {
    Object.assign(formData, {
      id: task.id,
      sectionId: task.sectionId,
      executionModeId: task.executionModeId,
      title: task.title,
      description: task.description,
      requiresReview: task.requiresReview,
      dueDate: task.dueDate,
      color: task.color || "#191919",
      assigneeIds: [],
    });
  };

  const getExecutionModes = async () => {
    return await exec(() => apiAuth.get("/tasks/execution-modes"), {
      mapper(res) {
        const extractedData = res.data.data ?? [];
        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        executionModes.value = data;
      },
      onError: (_) => {},
    });
  };

  const getSubmissionStatuses = async () => {
    return await exec(() => apiAuth.get("/tasks/submission-statuses"), {
      mapper(res) {
        const extractedData = res.data.data ?? [];
        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        submissionStatuses.value = transformToDropdownOptions(data);
      },
      onError: (_) => {},
    });
  };

  const getTasksBySpace = async (spaceSlug: string) => {
    return await exec(
      () =>
        apiAuth.get(`/tasks/space/${spaceSlug}`, {
          params: {
            page: paginated.page,
            page_size: paginated.pageSize,
            ...(paginated.sectionId ? { section_id: paginated.sectionId } : {}),
            ...(paginated.statusId ? { status_id: paginated.statusId } : {}),
            ...(paginated.assigneeId
              ? { assignee_id: paginated.assigneeId }
              : {}),
          },
        }),
      {
        mapper(res) {
          const extractedData = res.data.data?.data ?? [];
          return {
            data: extractedData.map(mapperTaskListItem),
            pagination: mapperPagination(res.data.data.paginate),
          };
        },
        onSuccess: (data) => {
          tasksList.value = data.data;
          Object.assign(paginated, structuredClone(data.pagination));
        },
        onError: (_) => {
          tasksList.value = [];
        },
      },
    );
  };

  const getTasksBySection = async (sectionSlug: string) => {
    return await exec(
      () =>
        apiAuth.get(`/tasks/section/${sectionSlug}`, {
          params: {
            page: paginated.page,
            page_size: paginated.pageSize,
            ...(paginated.statusId ? { status_id: paginated.statusId } : {}),
            ...(paginated.assigneeId
              ? { assignee_id: paginated.assigneeId }
              : {}),
          },
        }),
      {
        mapper(res) {
          const extractedData = res.data.data?.data ?? [];
          return {
            data: extractedData.map(mapperTaskListItem),
            pagination: mapperPagination(res.data.data.paginate),
          };
        },
        onSuccess: (data) => {
          tasksList.value = data.data;
          Object.assign(paginated, structuredClone(data.pagination));
        },
        onError: (_) => {
          tasksList.value = [];
        },
      },
    );
  };

  const getSpaceCalendar = async (
    spaceSlug: string,
    query: CalendarQueryParams,
  ) => {
    return await exec(
      () =>
        apiAuth.get(`/tasks/space/${spaceSlug}/calendar`, {
          params: {
            start_date: query.startDate,
            end_date: query.endDate,
            ...(query.view ? { view: query.view } : {}),
            ...(query.sectionId ? { section_id: query.sectionId } : {}),
            ...(query.statusId ? { status_id: query.statusId } : {}),
            ...(query.assigneeId ? { assignee_id: query.assigneeId } : {}),
            ...(query.search?.trim() ? { search: query.search.trim() } : {}),
          },
        }),
      {
        mapper(res) {
          const extractedData = res.data.data ?? {};
          return mapperCalendarResponse(extractedData);
        },
        onSuccess: (data) => {
          calendarItems.value = data.items;
          calendarTotal.value = data.total;
          calendarRange.value = data.range;
        },
        onError: (_) => {
          calendarItems.value = [];
          calendarTotal.value = 0;
        },
      },
    );
  };

  const getTaskById = async (id: number) => {
    return await exec(() => apiAuth.get(`/tasks/${id}`), {
      mapper(res) {
        const extractedData = res.data.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró la tarea solicitada.");
        }
        return mapperTaskDetail(extractedData);
      },
      onSuccess: (data) => {
        currentTask.value = data;
        assignFormFromTask(data);
      },
      onError: (_) => {},
    });
  };

  const create = async (spaceSlug: string) => {
    return await exec(
      () => apiAuth.post(`/tasks/space/${spaceSlug}`, taskCreateToJson(formData)),
      {
        mapper(res) {
          const ok = res.data.success ?? false;
          if (!ok) {
            throw new Error("Error al crear la tarea.");
          }
          return res.data.message ?? "Tarea creada correctamente.";
        },
        onSuccess: () => {
          resetFormData();
        },
        onError: (_) => {},
      },
    );
  };

  const update = async (id: number) => {
    return await exec(
      () => apiAuth.put(`/tasks/${id}`, taskUpdateToJson(formData)),
      {
        mapper(res) {
          const ok = res.data.success ?? false;
          if (!ok) {
            throw new Error("Error al actualizar la tarea.");
          }
          return res.data.message ?? "Tarea actualizada correctamente.";
        },
        onSuccess: () => {
          getTaskById(id);
        },
        onError: (_) => {},
      },
    );
  };

  const addAssignees = async (id: number, authIds: number[]) => {
    const result = await exec(
      () => apiAuth.post(`/tasks/${id}/assignees`, { auth_ids: authIds }),
      {
        mapper(res) {
          const ok = res.data.success ?? false;
          if (!ok) {
            throw new Error("Error al agregar asignados.");
          }
          return res.data.message ?? "Asignados agregados correctamente.";
        },
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
    if (result.isSuccess) {
      await getTaskById(id);
    }
    return result;
  };

  const removeAssignees = async (id: number, authIds: number[]) => {
    const result = await exec(
      () =>
        apiAuth.delete(`/tasks/${id}/assignees`, {
          data: { auth_ids: authIds },
        }),
      {
        mapper(res) {
          const ok = res.data.success ?? false;
          if (!ok) {
            throw new Error("Error al actualizar asignados.");
          }
          return res.data.message ?? "Asignados actualizados correctamente.";
        },
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
    if (result.isSuccess) {
      await getTaskById(id);
    }
    return result;
  };

  const updateSubmissionStatus = async (
    submissionId: number,
    statusId: number,
    taskId?: number,
  ) => {
    return await exec(
      () =>
        apiAuth.put(`/tasks/submissions/${submissionId}/status`, {
          status_id: statusId,
        }),
      {
        mapper(res) {
          const ok = res.data.success ?? false;
          if (!ok) {
            throw new Error("Error al cambiar el estado de la entrega.");
          }
          return (
            res.data.message ?? "Estado de la entrega actualizado correctamente."
          );
        },
        onSuccess: () => {
          if (currentTask.value) {
            const target = currentTask.value.submissions.find(
              (s) => s.id === submissionId,
            );
            if (target) target.statusId = statusId;
          }
          if (taskId) {
            getTaskById(taskId);
          }
        },
        onError: (_) => {},
      },
    );
  };

  const updateSubmissionContent = async (
    submissionId: number,
    content: string,
  ) => {
    return await exec(
      () =>
        apiAuth.put(`/tasks/submissions/${submissionId}/content`, { content }),
      {
        mapper(res) {
          const ok = res.data.success ?? false;
          if (!ok) {
            throw new Error("Error al guardar el contenido de la entrega.");
          }
          return (
            res.data.message ??
            "Contenido de la entrega actualizado correctamente."
          );
        },
        onSuccess: () => {
          if (currentTask.value) {
            const target = currentTask.value.submissions.find(
              (s) => s.id === submissionId,
            );
            if (target) target.content = content;
          }
        },
        onError: (_) => {},
      },
    );
  };

  const getSubmissionComments = async (submissionId: number) => {
    return await exec(
      () => apiAuth.get(`/tasks/submissions/${submissionId}/comments`),
      {
        mapper(res) {
          const extractedData = res.data.data ?? [];
          return extractedData.map(mapperSubmissionComment);
        },
        onSuccess: (data) => {
          commentsList.value = data;
        },
        onError: (_) => {
          commentsList.value = [];
        },
      },
    );
  };

  const addSubmissionComment = async (
    submissionId: number,
    content: string,
  ) => {
    return await exec(
      () =>
        apiAuth.post(`/tasks/submissions/${submissionId}/comments`, {
          content: content.trim(),
        }),
      {
        mapper(res) {
          const ok = res.data.success ?? false;
          if (!ok) {
            throw new Error("Error al agregar comentario.");
          }
          return res.data.message ?? "Comentario agregado correctamente.";
        },
        onSuccess: () => {
          getSubmissionComments(submissionId);
        },
        onError: (_) => {},
      },
    );
  };

  return {
    loading,
    paginated,
    executionModes,
    submissionStatuses,
    tasksList,
    calendarItems,
    calendarTotal,
    calendarRange,
    currentTask,
    commentsList,
    formData,
    resetFormData,
    resetPagination,
    resetCalendar,
    assignFormFromTask,
    getExecutionModes,
    getSubmissionStatuses,
    getTasksBySpace,
    getTasksBySection,
    getSpaceCalendar,
    getTaskById,
    create,
    update,
    addAssignees,
    removeAssignees,
    updateSubmissionStatus,
    updateSubmissionContent,
    getSubmissionComments,
    addSubmissionComment,
  };
});
