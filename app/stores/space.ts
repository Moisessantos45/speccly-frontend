export const useSpaceStore = defineStore("space", () => {
  const { exec, loading } = useApiResult();
  const paginated = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const paginatedMembers = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const roles = ref<BaseDropdownOption[]>([]);
  const types = ref<BaseDropdownOption[]>([]);
  const statusesMember = ref<BaseDropdownOption[]>([]);
  const spacesList = ref<Space[]>([]);
  const currentSpace = ref<Space | null>(null);
  const permissions = ref<SpacePermissions>(
    structuredClone(initialSpacePermissions),
  );
  const dashboard = ref<SpaceDashboard>(structuredClone(initialSpaceDashboard));
  const membersList = ref<SpaceMemberItem[]>([]);
  const activeMembersList = ref<SpaceMemberItem[]>([]);
  const formData = reactive<FormSpace>(structuredClone(initialFormSpace));
  const inviteForm = reactive<InviteMemberForm>(
    structuredClone(initialInviteMemberForm),
  );

  const isOwner = computed(() => permissions.value.isOwner);
  const isManager = computed(() => permissions.value.isManager);

  const resetPermissions = () => {
    permissions.value = structuredClone(initialSpacePermissions);
  };

  const resetDashboard = () => {
    dashboard.value = structuredClone(initialSpaceDashboard);
  };

  const getSpaceDashboard = async (slug: string, limit?: number) => {
    return await exec(
      () =>
        apiAuth.get(`/spaces/${slug}/dashboard`, {
          params: limit ? { limit } : undefined,
        }),
      {
        mapper(res) {
          const extractedData = res.data.data ?? null;
          if (!extractedData) {
            throw new Error("No se pudo obtener el dashboard del espacio.");
          }

          return mapperSpaceDashboard(extractedData);
        },
        onSuccess: (data) => {
          dashboard.value = data;
        },
        onError: () => {
          resetDashboard();
        },
      },
    );
  };

  const getMyPermissions = async (slug: string) => {
    return await exec(() => apiAuth.get(`/spaces/members/${slug}/me`), {
      mapper(res) {
        const extractedData = res.data.data ?? null;
        if (!extractedData) {
          throw new Error("No tienes acceso a este espacio.");
        }

        return mapperSpacePermissions(extractedData);
      },
      onSuccess: (data) => {
        permissions.value = data;
      },
      onError: () => {
        resetPermissions();
      },
    });
  };

  const resetFormData = () => {
    Object.assign(formData, structuredClone(initialFormSpace));
  };

  const resetInviteForm = () => {
    Object.assign(inviteForm, structuredClone(initialInviteMemberForm));
  };

  const getSpaceRoles = async () => {
    return await exec(() => apiAuth.get("/spaces/roles"), {
      mapper(res) {
        const extractedData = res.data.data ?? [];
        if (!extractedData) {
          throw new Error(
            "Error al obtener los roles de espacio. Por favor, intenta de nuevo.",
          );
        }

        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        roles.value = data;
      },
      onError: (_) => {},
    });
  };

  const getSpaceTypes = async () => {
    return await exec(() => apiAuth.get("/spaces/types"), {
      mapper(res) {
        const extractedData = res.data.data ?? [];
        if (!extractedData) {
          throw new Error(
            "Error al obtener los tipos de espacio. Por favor, intenta de nuevo.",
          );
        }

        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        types.value = transformToDropdownOptions(data);
      },
      onError: (_) => {},
    });
  };

  const getSpaceStatusesMember = async () => {
    return await exec(() => apiAuth.get("/spaces/members/statuses"), {
      mapper(res) {
        const extractedData = res.data.data ?? [];
        if (!extractedData) {
          throw new Error(
            "Error al obtener los estados de los miembros. Por favor, intenta de nuevo.",
          );
        }

        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        statusesMember.value = transformToDropdownOptions(data, "Todos");
      },
      onError: (_) => {},
    });
  };

  const getSpaces = async () => {
    return await exec(
      () =>
        apiAuth.get("/spaces", {
          params: {
            page: paginated.page,
            page_size: paginated.pageSize,
          },
        }),
      {
        mapper(res) {
          const extractedData = res.data.data.data ?? [];

          return {
            data: extractedData.map(mapperSpace),
            pagination: mapperPagination(res.data.data.paginate),
          };
        },
        onSuccess: (data) => {
          spacesList.value = data.data;
          Object.assign(paginated, structuredClone(data.pagination));
        },
        onError: (_) => {},
      },
    );
  };

  const getSpaceMembers = async (slug: string) => {
    return await exec(
      () =>
        apiAuth.get(`/spaces/members/${slug}`, {
          params: {
            page: paginatedMembers.page,
            page_size: paginatedMembers.pageSize,
            state: paginatedMembers.state,
          },
        }),
      {
        mapper(res) {
          const extractedData = res.data.data.data ?? [];

          return {
            data: extractedData.map(mapperSpaceMember),
            pagination: mapperPagination(res.data.data.paginate),
          };
        },
        onSuccess: (data) => {
          membersList.value = data.data;
          Object.assign(paginatedMembers, structuredClone(data.pagination));
        },
        onError: (_) => {},
      },
    );
  };

  const getActiveSpaceMembers = async (slug: string) => {
    return await exec(
      () =>
        apiAuth.get(`/spaces/members/${slug}`, {
          params: {
            page: 1,
            page_size: 100,
            state: 2,
          },
        }),
      {
        mapper(res) {
          const extractedData = res.data.data?.data ?? [];
          return extractedData.map((item: Record<string, unknown>) => ({
            ...mapperSpaceMember(item),
            statusId: 2,
          }));
        },
        onSuccess: (data) => {
          activeMembersList.value = data;
        },
        onError: (_) => {
          activeMembersList.value = [];
        },
      },
    );
  };

  const getSpaceById = async (id: number) => {
    return await exec(() => apiAuth.get(`/spaces/${id}`), {
      mapper(res) {
        const extractedData = res.data.data ?? null;
        if (!extractedData) {
          throw new Error(
            "Error al obtener el espacio. Por favor, intenta de nuevo.",
          );
        }

        return mapperSpace(extractedData);
      },
      onSuccess: (data) => {
        currentSpace.value = data;
        Object.assign(formData, structuredClone(data));
      },
      onError: (_) => {},
    });
  };

  const getSpaceBySlug = async (slug: string) => {
    return await exec(() => apiAuth.get(`/spaces/slug/${slug}`), {
      mapper(res) {
        const extractedData = res.data.data ?? null;
        if (!extractedData) {
          throw new Error(
            "Error al obtener el espacio. Por favor, intenta de nuevo.",
          );
        }

        return mapperSpace(extractedData);
      },
      onSuccess: (data) => {
        currentSpace.value = data;
        Object.assign(formData, structuredClone(data));
      },
      onError: (_) => {},
    });
  };

  const create = async () => {
    return await exec(() => apiAuth.post("/spaces", spaceToJson(formData)), {
      mapper(res) {
        const extractedData = res.data.success ?? false;
        if (!extractedData) {
          throw new Error(
            "Error al crear el espacio. Por favor, intenta de nuevo.",
          );
        }

        return res.data.message ?? "Espacio creado correctamente.";
      },
      onSuccess: () => {
        getSpaces();
      },
      onError: (_) => {},
    });
  };

  const update = async (id: number) => {
    return await exec(
      () => apiAuth.put(`/spaces/${id}`, spaceToJson(formData)),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al actualizar el espacio. Por favor, intenta de nuevo.",
            );
          }

          return res.data.message ?? "Espacio actualizado correctamente.";
        },
        onSuccess: () => {
          getSpaces();
        },
        onError: (_) => {},
      },
    );
  };

  const deactivate = async (id: number) => {
    return await exec(() => apiAuth.delete(`/spaces/${id}`), {
      mapper(res) {
        const extractedData = res.data.success ?? false;
        if (!extractedData) {
          throw new Error(
            "Error al desactivar el espacio. Por favor, intenta de nuevo.",
          );
        }

        return res.data.message ?? "Espacio desactivado correctamente.";
      },
      onSuccess: () => {
        spacesList.value = spacesList.value.filter((s) => s.id !== id);
        getSpaces();
      },
      onError: (_) => {},
    });
  };

  const joinSpace = async (invitationId: string) => {
    return await exec(
      () =>
        apiAuth.post("/spaces/members/join", undefined, {
          params: { invitation_id: invitationId.trim() },
        }),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al aceptar la invitación. Por favor, intenta de nuevo.",
            );
          }

          return res.data.message ?? "Te has unido al espacio correctamente.";
        },
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const inviteMember = async (
    slug: string,
    payload?: { email: string; roleId: number },
  ) => {
    const email = (payload?.email ?? inviteForm.email).trim();
    const roleId = payload?.roleId ?? inviteForm.roleId;

    return await exec(
      () =>
        apiAuth.post(`/spaces/members/${slug}`, {
          email,
          role_id: roleId,
        }),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al invitar al miembro. Por favor, intenta de nuevo.",
            );
          }

          return res.data.message ?? "Miembro agregado correctamente.";
        },
        onSuccess: () => {
          getSpaceMembers(slug);
        },
        onError: (_) => {},
      },
    );
  };

  const resendInvitation = async (slug: string, email: string) => {
    return await exec(
      () =>
        apiAuth.post(`/spaces/members/${slug}/resend-invitation`, {
          email: email.trim(),
        }),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al reenviar la invitación. Por favor, intenta de nuevo.",
            );
          }

          return res.data.message ?? "Invitación reenviada correctamente.";
        },
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const updateMemberRole = async (
    slug: string,
    memberAuthId: number,
    roleId: number,
  ) => {
    return await exec(
      () =>
        apiAuth.put(`/spaces/members/${slug}/${memberAuthId}/role`, {
          role_id: roleId,
        }),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al actualizar el rol del miembro. Por favor, intenta de nuevo.",
            );
          }

          return (
            res.data.message ?? "Rol del miembro actualizado correctamente."
          );
        },
        onSuccess: () => {
          getSpaceMembers(slug);
        },
        onError: (_) => {},
      },
    );
  };

  const updateMemberStatus = async (
    slug: string,
    memberAuthId: number,
    statusId: number,
  ) => {
    return await exec(
      () =>
        apiAuth.put(`/spaces/members/${slug}/${memberAuthId}/status`, {
          status_id: statusId,
        }),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al actualizar el estado del miembro. Por favor, intenta de nuevo.",
            );
          }

          return (
            res.data.message ?? "Estado del miembro actualizado correctamente."
          );
        },
        onSuccess: () => {
          getSpaceMembers(slug);
        },
        onError: (_) => {},
      },
    );
  };

  return {
    loading,
    paginated,
    paginatedMembers,
    roles,
    types,
    statusesMember,
    spacesList,
    currentSpace,
    permissions,
    dashboard,
    isOwner,
    isManager,
    membersList,
    activeMembersList,
    formData,
    inviteForm,
    resetFormData,
    resetInviteForm,
    resetPermissions,
    resetDashboard,
    getMyPermissions,
    getSpaceDashboard,
    getSpaceRoles,
    getSpaceTypes,
    getSpaceStatusesMember,
    getSpaces,
    getSpaceById,
    getSpaceBySlug,
    create,
    update,
    deactivate,
    getSpaceMembers,
    getActiveSpaceMembers,
    joinSpace,
    inviteMember,
    resendInvitation,
    updateMemberRole,
    updateMemberStatus,
  };
});
