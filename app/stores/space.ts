export const useSpaceStore = defineStore("space", () => {
  const { exec, loading } = useApiResult();
  const paginated = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const types = ref<BaseDropdownOption[]>([]);
  const spacesList = ref<Space[]>([]);
  const currentSpace = ref<Space | null>(null);
  const membersList = ref<SpaceMemberItem[]>([]);
  const formData = reactive<FormSpace>(structuredClone(initialFormSpace));
  const inviteForm = reactive<InviteMemberForm>(
    structuredClone(initialInviteMemberForm),
  );

  const resetFormData = () => {
    Object.assign(formData, structuredClone(initialFormSpace));
  };

  const resetInviteForm = () => {
    Object.assign(inviteForm, structuredClone(initialInviteMemberForm));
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
          if (!extractedData) {
            throw new Error(
              "Error al obtener los espacios. Por favor, intenta de nuevo.",
            );
          }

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

  const getSpaceMembers = async (slug: string) => {
    return await exec(() => apiAuth.get(`/spaces/members/${slug}`), {
      mapper(res) {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
        return list.map(mapperSpaceMember);
      },
      onSuccess: (data) => {
        membersList.value = data;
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
          const exists = membersList.value.some(
            (m) => m.email.toLowerCase() === email.toLowerCase(),
          );
          if (!exists) {
            membersList.value.unshift({
              authId: 0,
              name: email.split("@")[0] || email,
              email,
              roleId,
              statusId: 1,
            });
          }
          resetInviteForm();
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

          return res.data.message ?? "Rol del miembro actualizado correctamente.";
        },
        onSuccess: () => {
          const target = membersList.value.find((m) => m.authId === memberAuthId);
          if (target) target.roleId = roleId;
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
          const target = membersList.value.find((m) => m.authId === memberAuthId);
          if (target) target.statusId = statusId;
        },
        onError: (_) => {},
      },
    );
  };

  return {
    loading,
    paginated,
    types,
    spacesList,
    currentSpace,
    membersList,
    formData,
    inviteForm,
    resetFormData,
    resetInviteForm,
    getSpaceTypes,
    getSpaces,
    getSpaceById,
    getSpaceBySlug,
    create,
    update,
    deactivate,
    getSpaceMembers,
    joinSpace,
    inviteMember,
    resendInvitation,
    updateMemberRole,
    updateMemberStatus,
  };
});
