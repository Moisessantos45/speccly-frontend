
export const useUserStore = defineStore("user", () => {
  const { exec, loading, alertMessage } = useApiResult();
  const dataForm = reactive<User>(structuredClone(initialUserState));

  const resetUserState = () => {
    Object.assign(dataForm, structuredClone(initialUserState));
  };

  const getUser = async () => {
    return await exec(() => apiAuth.get("/users/me"), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error(
            "Error al obtener el perfil del usuario. Por favor, intenta de nuevo.",
          );
        }
        return mapperUser(extractedData);
      },
      onSuccess: (data) => {
        Object.assign(dataForm, structuredClone(data));
      },
      onError: () => { },
    });
  };

  const create = async () => {
    return await exec(() => apiAuth.post("/users/complete-profile", userToJson(dataForm)), {
      mapper(res) {
        const success = res.data.success ?? false;
        if (!success) {
          throw new Error(
            "Error al iniciar sesión. Por favor, intenta de nuevo.",
          );
        }
        return res.data.message ?? "Usuario creado exitosamente";
      },
      onSuccess: (_) => {
        getUser();
      },
      onError: (_) => { },
    });
  };

  const update = async () => {
    return await exec(() => apiAuth.put("/users", userToJson(dataForm)), {
      mapper(res) {
        const extractedMessage = res.data?.message ?? "";
        if (!extractedMessage) {
          throw new Error(
            "Error al actualizar el perfil. Por favor, intenta de nuevo.",
          );
        }
        return extractedMessage;
      },
      onSuccess: () => {
        getUser();
      },
      onError: () => { },
    });
  };

  const uploadAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    return await exec(
      () =>
        apiAuth.post("/users/upload-avatar", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }),
      {
        mapper(res) {
          const success = res.data.success ?? false;
          if (!success) {
            throw new Error(
              "Error al subir el avatar. Por favor, intenta de nuevo.",
            );
          }
          return res.data.message ?? "Avatar subido exitosamente";
        },
        onSuccess: () => {
          getUser();
        },
        onError: (_) => { },
      },
    );
  };


  return {
    dataForm,
    loading,
    alertMessage,
    resetUserState,
    getUser,
    create,
    update,
    uploadAvatar,
  };
});
