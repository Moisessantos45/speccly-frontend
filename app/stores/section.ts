export const useSectionStore = defineStore("section", () => {
  const { exec, loading } = useApiResult();
  const paginated = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const stateFilter = ref<number>(0);
  const statuses = ref<BaseDropdownOption[]>([]);
  const sectionsList = ref<Section[]>([]);
  const currentSection = ref<Section | null>(null);
  const formData = reactive<FormSection>(structuredClone(initialFormSection));

  const resetFormData = () => {
    Object.assign(formData, structuredClone(initialFormSection));
  };

  const assignFormFromSection = (section: Section) => {
    Object.assign(formData, {
      id: section.id,
      name: section.name,
      description: section.description,
      statusId: section.statusId,
      position: section.position,
      color: section.color || "#191919",
    });
  };

  const getSectionStatuses = async () => {
    return await exec(() => apiAuth.get("/sections/statuses"), {
      mapper(res) {
        const extractedData = res.data.data ?? [];
        if (!extractedData) {
          throw new Error(
            "Error al obtener los estados de sección. Por favor, intenta de nuevo.",
          );
        }

        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        statuses.value = transformToDropdownOptions(data);
      },
      onError: (_) => {},
    });
  };

  const getSectionsBySpace = async (spaceSlug: string) => {
    return await exec(
      () =>
        apiAuth.get(`/sections/space/${spaceSlug}`, {
          params: {
            page: paginated.page,
            page_size: paginated.pageSize,
            ...(stateFilter.value > 0 ? { state: stateFilter.value } : {}),
          },
        }),
      {
        mapper(res) {
          const extractedData = res.data.data?.data ?? [];
          if (!extractedData) {
            throw new Error(
              "Error al obtener las secciones. Por favor, intenta de nuevo.",
            );
          }

          return {
            data: extractedData.map(mapperSection),
            pagination: mapperPagination(res.data.data.paginate),
          };
        },
        onSuccess: (data) => {
          sectionsList.value = data.data;
          Object.assign(paginated, structuredClone(data.pagination));
        },
        onError: (_) => {},
      },
    );
  };

  const getSectionBySlug = async (slug: string) => {
    return await exec(() => apiAuth.get(`/sections/slug/${slug}`), {
      mapper(res) {
        const extractedData = res.data.data ?? null;
        if (!extractedData) {
          throw new Error(
            "Error al obtener la sección. Por favor, intenta de nuevo.",
          );
        }

        return mapperSection(extractedData);
      },
      onSuccess: (data) => {
        currentSection.value = data;
        assignFormFromSection(data);
      },
      onError: (_) => {},
    });
  };

  const getSectionById = async (id: number) => {
    return await exec(() => apiAuth.get(`/sections/${id}`), {
      mapper(res) {
        const extractedData = res.data.data ?? null;
        if (!extractedData) {
          throw new Error(
            "Error al obtener la sección. Por favor, intenta de nuevo.",
          );
        }

        return mapperSection(extractedData);
      },
      onSuccess: (data) => {
        currentSection.value = data;
        assignFormFromSection(data);
      },
      onError: (_) => {},
    });
  };

  const create = async (spaceSlug: string) => {
    return await exec(
      () =>
        apiAuth.post(
          `/sections/space/${spaceSlug}`,
          sectionCreateToJson(formData),
        ),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al crear la sección. Por favor, intenta de nuevo.",
            );
          }

          return res.data.message ?? "Sección creada correctamente.";
        },
        onSuccess: () => {
          getSectionsBySpace(spaceSlug);
        },
        onError: (_) => {},
      },
    );
  };

  const update = async (id: number, spaceSlug?: string) => {
    return await exec(
      () => apiAuth.put(`/sections/${id}`, sectionUpdateToJson(formData)),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al actualizar la sección. Por favor, intenta de nuevo.",
            );
          }

          return res.data.message ?? "Sección actualizada correctamente.";
        },
        onSuccess: () => {
          const target = sectionsList.value.find((s) => s.id === id);
          if (target) {
            target.name = formData.name.trim() || target.name;
            target.description = formData.description.trim();
            target.position = Number(formData.position);
            target.color = formData.color.trim() || target.color;
          }
          if (currentSection.value?.id === id) {
            currentSection.value = {
              ...currentSection.value,
              name: formData.name.trim() || currentSection.value.name,
              description: formData.description.trim(),
              position: Number(formData.position),
              color: formData.color.trim() || currentSection.value.color,
            };
          }
          if (spaceSlug) {
            getSectionsBySpace(spaceSlug);
          }
        },
        onError: (_) => {},
      },
    );
  };

  const updateStatus = async (
    id: number,
    statusId: number,
    spaceSlug?: string,
  ) => {
    return await exec(
      () => apiAuth.put(`/sections/${id}/status`, { status_id: statusId }),
      {
        mapper(res) {
          const extractedData = res.data.success ?? false;
          if (!extractedData) {
            throw new Error(
              "Error al cambiar el estado de la sección. Por favor, intenta de nuevo.",
            );
          }

          return (
            res.data.message ?? "Estado de la sección actualizado correctamente."
          );
        },
        onSuccess: () => {
          const target = sectionsList.value.find((s) => s.id === id);
          if (target) target.statusId = statusId;
          if (currentSection.value?.id === id) {
            currentSection.value = {
              ...currentSection.value,
              statusId,
            };
          }
          if (spaceSlug) {
            getSectionsBySpace(spaceSlug);
          }
        },
        onError: (_) => {},
      },
    );
  };

  return {
    loading,
    paginated,
    stateFilter,
    statuses,
    sectionsList,
    currentSection,
    formData,
    resetFormData,
    assignFormFromSection,
    getSectionStatuses,
    getSectionsBySpace,
    getSectionBySlug,
    getSectionById,
    create,
    update,
    updateStatus,
  };
});
