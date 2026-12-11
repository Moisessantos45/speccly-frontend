const authMapper = (data: Record<string, unknown>): Auth => {
  return {
    id: getNumber(data.id),
    email: getString(data.email),
    twoFactorEnabled: getBoolean(data.two_factor_enabled),
    firstSession: getBoolean(data.first_session),
    fullProfile: getBoolean(data.full_profile, true),
    emailConfirmed: getBoolean(data.email_confirmed),
    active: getBoolean(data.active, true),
    token: getString(data.token),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const authToJson = (auth: Partial<Auth>) => ({
  id: auth.id,
  email: auth.email,
  two_factor_enabled: auth.twoFactorEnabled,
  first_session: auth.firstSession,
  full_profile: auth.fullProfile,
  email_confirmed: auth.emailConfirmed,
  active: auth.active,
  token: auth.token,
});

export { authMapper, authToJson };
