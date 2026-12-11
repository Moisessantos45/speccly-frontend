type LoginFlowResult =
  | { status: "AUTHENTICATED"; token: string; auth: Auth }
  | { status: "PENDING_2FA" };

const PENDING_2FA_STORAGE_KEY = "mabiops_pending_2fa";

const readPendingTwoFactor = (): boolean => {
  try {
    return sessionStorage.getItem(PENDING_2FA_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const writePendingTwoFactor = (pending: boolean) => {
  try {
    if (pending) {
      sessionStorage.setItem(PENDING_2FA_STORAGE_KEY, "1");
    } else {
      sessionStorage.removeItem(PENDING_2FA_STORAGE_KEY);
    }
  } catch {
  }
};

export const useAuthStore = defineStore("auth", () => {
  const { exec, loading } = useApiResult();
  const authenticated = ref(false);
  const alertMessage = ref<AlertState>({ error: false, msg: "" });
  const authData = ref<Auth>(structuredClone(initialAuthState));
  const accountNotVerified = ref(false);
  const requiresTwoFactor = ref(readPendingTwoFactor());
  const totpData = ref<TotpSetup>(structuredClone(initialTotpSetup));
  const token = ref("");
  const suppressAutoRefresh = ref(false);
  let sessionRequest: Promise<void> | null = null;

  const setPendingTwoFactor = (pending: boolean) => {
    requiresTwoFactor.value = pending;
    writePendingTwoFactor(pending);
  };

  const setAuthenticated = (value: boolean) => {
    authenticated.value = value;
  };

  const setAlertMessage = (message: AlertState) => {
    alertMessage.value = message;

    setTimeout(() => {
      alertMessage.value = { error: false, msg: "" };
    }, 5000);
  };

  const getToken = () => {
    return token.value || authData.value.token || "";
  };

  const setToken = (newToken: string) => {
    token.value = newToken;
    authData.value.token = newToken;
    suppressAutoRefresh.value = false;
  };

  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const clearAlert = () => {
    setTimeout(() => {
      alertMessage.value = { error: false, msg: "" };
    }, 5000);
  };

  const clearAuthData = (keepPendingTwoFactor = false) => {
    authData.value = structuredClone(initialAuthState);
    authenticated.value = false;
    token.value = "";
    accountNotVerified.value = false;
    totpData.value = structuredClone(initialTotpSetup);
    if (!keepPendingTwoFactor) {
      setPendingTwoFactor(false);
    }
  };

  const getRefreshToken = async () => {
    let refreshedToken = "";
    await exec(
      () =>
        apiAuth.post(
          "/auth/refresh-token",
          {},
          {
            withCredentials: true,
          },
        ),
      {
        mapper: (res) => {
          const extractedData = res.data?.data ?? null;
          if (!extractedData || !extractedData.token) {
            throw new Error(
              "Error al refrescar el token. Por favor, intenta de nuevo.",
            );
          }

          return extractedData.token.toString();
        },
        onSuccess: (mappedData) => {
          authData.value.token = mappedData;
          token.value = mappedData;
          refreshedToken = mappedData;
        },
        onError: () => {
          authenticated.value = false;
        },
      },
    );

    if (!refreshedToken) {
      throw new Error("No se pudo obtener un nuevo token");
    }

    return refreshedToken;
  };

  const getSession = async () => {
    if (sessionRequest) return sessionRequest;

    sessionRequest = (async () => {
      if (requiresTwoFactor.value && !getToken()) {
        authenticated.value = false;
        return;
      }

      if (suppressAutoRefresh.value && !getToken()) {
        return;
      }

      if (!getToken()) {
        try {
          await getRefreshToken();
        } catch {
          clearAuthData(requiresTwoFactor.value);
          return;
        }
      }

      await exec(() => apiAuth.get("/auth/session"), {
        mapper: (res) => {
          const extractedData = res.data?.data ?? null;
          return extractedData ? authMapper(extractedData) : null;
        },
        onSuccess: (mappedData) => {
          if (mappedData) {
            const currentToken = getToken();
            authData.value = {
              ...mappedData,
              token: mappedData.token || currentToken,
            };
            authenticated.value = true;
            setPendingTwoFactor(false);
          } else {
            authenticated.value = false;
          }
        },
        onError: () => {
          authenticated.value = false;
        },
      });
    })();

    try {
      await sessionRequest;
    } finally {
      sessionRequest = null;
    }
  };

  const register = async (
    email: string,
    password: string,
  ) => {
    const endpoint = "/auth/register";
    return await exec(() => apiAuth.post(endpoint, { email, password }), {
      mapper: (res) => res.data.message ?? "Registro exitoso...",
      onSuccess: (msg) => {
        alertMessage.value = { error: false, msg };
      },
      onError: (errorMsg) => {
        alertMessage.value = { error: true, msg: errorMsg.msg };
      },
    });
  };

  const verifyAccount = async (token: string) => {
    await exec(
      () =>
        apiAuth.get(`/auth/confirm-account`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      {
        mapper: (res) =>
          res.data.message ?? "Cuenta verificada exitosamente...",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );

    clearAlert();
  };


  const login = async (email: string, password: string) => {
    accountNotVerified.value = false;
    setPendingTwoFactor(false);

    return await exec(() => apiAuth.post("/auth/login", { email, password }), {
      mapper: (res) => {
        const isPendingTwoFactor =
          res.status === 202 || res.data?.code === "PENDING_2FA";

        if (isPendingTwoFactor) {
          return { status: "PENDING_2FA" } as LoginFlowResult;
        }

        const extractedData = res.data?.data ?? null;
        const accessToken = extractedData?.token?.toString() ?? "";

        if (!extractedData || !accessToken) {
          throw new Error(
            "Error al iniciar sesión. Por favor, intenta de nuevo.",
          );
        }

        return {
          status: "AUTHENTICATED",
          token: accessToken,
          auth: authMapper(extractedData),
        } as LoginFlowResult;
      },
      onSuccess: (mappedData) => {
        if (mappedData.status === "PENDING_2FA") {
          clearAuthData(true);
          setPendingTwoFactor(true);
          suppressAutoRefresh.value = true;
          alertMessage.value = {
            error: false,
            msg: "Se requiere verificación de dos factores.",
          };
          return;
        }

        authData.value = mappedData.auth;
        setToken(mappedData.token);
        authenticated.value = true;
        suppressAutoRefresh.value = false;
        setPendingTwoFactor(false);
        alertMessage.value = {
          error: false,
          msg: "Inicio de sesión exitoso.",
        };
      },
      onError: (errorMsg) => {
        const isNotVerified =
          errorMsg.status === 403 && errorMsg.code === "EMAIL_NOT_VERIFIED";
        alertMessage.value = {
          error: true,
          msg: isNotVerified ? "Correo no verificado." : errorMsg.msg,
        };
        accountNotVerified.value = isNotVerified;
        setPendingTwoFactor(false);
      },
    });
  };

  const verifyLoginTwoFactor = async (code: string) => {
    return await exec(
      () =>
        apiAuth.post(
          "/auth/2fa/verify",
          { code: code.trim() },
          { withCredentials: true },
        ),
      {
        mapper: (res) => {
          const extractedData = res.data?.data ?? null;
          const accessToken = extractedData?.token?.toString() ?? "";

          if (!extractedData || !accessToken) {
            throw new Error(
              "Error al verificar el código 2FA. Por favor, intenta de nuevo.",
            );
          }

          return {
            token: accessToken,
            auth: authMapper(extractedData),
          };
        },
        onSuccess: ({ token: accessToken, auth }) => {
          authData.value = auth;
          setToken(accessToken);
          authenticated.value = true;
          suppressAutoRefresh.value = false;
          setPendingTwoFactor(false);
          alertMessage.value = {
            error: false,
            msg: "Código 2FA verificado correctamente.",
          };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  const enableTwoFactor = async () => {
    return await exec(() => apiAuth.post("/auth/2fa/enable"), {
      mapper: (res) => {
        const extractedData = res.data?.data ?? null;
        if (!extractedData || !extractedData.uri || !extractedData.secret) {
          throw new Error(
            "Error al habilitar la autenticación de dos factores.",
          );
        }
        return {
          uri: extractedData.uri.toString(),
          secret: extractedData.secret.toString(),
        } as TotpSetup;
      },
      onSuccess: (data) => {
        totpData.value = data;
        authData.value.twoFactorEnabled = true;
        alertMessage.value = {
          error: false,
          msg: "2FA habilitado exitosamente.",
        };
      },
      onError: (errorMsg) => {
        alertMessage.value = { error: true, msg: errorMsg.msg };
      },
    });
  };

  const disableTwoFactor = async () => {
    return await exec(() => apiAuth.post("/auth/2fa/disable"), {
      mapper: (res) =>
        res.data?.message ?? "2FA deshabilitado exitosamente.",
      onSuccess: (msg) => {
        alertMessage.value = { error: false, msg };
        totpData.value = structuredClone(initialTotpSetup);
        authData.value.twoFactorEnabled = false;
      },
      onError: (errorMsg) => {
        alertMessage.value = { error: true, msg: errorMsg.msg };
      },
    });
  };

  const forwardEmailVerification = async (email: string) => {
    const result = await exec(
      () =>
        apiAuth.post("/auth/forward-email-verification", {
          email,
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Correo de verificación reenviado exitosamente.",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );

    clearAlert();
    return result;
  };

  const verifyEmail = async (email: string) => {
    return await exec(() => apiAuth.post("/auth/verify-email", { email }), {
      mapper: (res) => ({
        message: res.data?.message ?? "",
        exist: Boolean(res.data?.data?.exist),
      }),
      onError: (errorMsg) => {
        alertMessage.value = { error: true, msg: errorMsg.msg };
      },
    });
  };

  const logout = async () => {
    await exec(
      () =>
        apiAuth.post("/auth/logout", null, {
          withCredentials: true,
        }),
      {
        mapper: () => "Sesión cerrada exitosamente.",
        onSuccess: () => {
          suppressAutoRefresh.value = true;
          clearAuthData(false);
        },
        onError: () => {
          suppressAutoRefresh.value = true;
          clearAuthData(false);
          alertMessage.value = {
            error: true,
            msg: "Hubo un error al cerrar sesión en el servidor.",
          };
        },
      },
    );

    clearAlert();
  };

  const forgotPassword = async (email: string) => {
    return await exec(() => apiAuth.post("/auth/forgot-password", { email }), {
      mapper: (res) =>
        res.data?.message ??
        "Se ha enviado un correo para restablecer tu contraseña.",
      onSuccess: (msg) => {
        alertMessage.value = { error: false, msg };
      },
      onError: (errorMsg) => {
        alertMessage.value = { error: true, msg: errorMsg.msg };
      },
    });
  };

  const resetPassword = async (recoveryToken: string, newPassword: string) => {
    return await exec(
      () =>
        apiAuth.patch(
          "/auth/reset-password",
          { new_password: newPassword },
          {
            headers: { Authorization: `Bearer ${recoveryToken}` },
          },
        ),
      {
        mapper: (res) =>
          res.data?.message ??
          "Contraseña restablecida exitosamente. Ya puedes iniciar sesión.",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  const updatePassword = async (
    currentPassword: string,
    newPassword: string,
  ) => {
    return await exec(
      () =>
        apiAuth.patch("/auth/change-password", {
          current_password: currentPassword,
          new_password: newPassword,
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Contraseña actualizada exitosamente.",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  return {
    authData,
    loading,
    accountNotVerified,
    requiresTwoFactor,
    totpData,
    alertMessage,
    authenticated,
    token,
    setAuthenticated,
    setPendingTwoFactor,
    setAlertMessage,
    setToken,
    getToken,
    getSession,
    getHeaders,
    getRefreshToken,
    forwardEmailVerification,
    verifyEmail,
    enableTwoFactor,
    disableTwoFactor,
    verifyLoginTwoFactor,
    register,
    verifyAccount,
    login,
    logout,
    forgotPassword,
    resetPassword,
    updatePassword,
    clearAuthData,
  };
});
