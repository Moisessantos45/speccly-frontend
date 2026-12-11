export const useSpaceStore = defineStore("space", () => {
  const { exec, loading } = useApiResult();
  const paginated = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const types = ref<BaseDropdownOption[]>([]);
  const spacesList = ref<Space[]>([]);
  const formData = reactive<FormSpace>(structuredClone(initialFormSpace));

  const resetFormData = () => {
    Object.assign(formData, structuredClone(initialFormSpace));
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
            pageSize: paginated.pageSize,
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
      onSuccess: (data) => {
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
        onSuccess: (data) => {
          getSpaces();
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
    formData,
    resetFormData,
    getSpaceTypes,
    getSpaces,
    getSpaceById,
    create,
    update,
  };
});
