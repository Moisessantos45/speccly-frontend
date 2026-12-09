interface Auth {
  id: number;
  email: string;
  twoFactorEnabled: boolean;
  firstSession: boolean;
  fullProfile: boolean;
  emailConfirmed: boolean;
  active: boolean;
  token: string;
  createdAt: string;
  updatedAt: string;
}

interface TotpSetup {
  secret: string;
  uri: string;
}

const initialAuthState: Auth = {
  id: 0,
  email: "",
  twoFactorEnabled: false,
  firstSession: false,
  fullProfile: false,
  emailConfirmed: false,
  active: true,
  token: "",
  createdAt: "",
  updatedAt: "",
};

const initialTotpSetup: TotpSetup = {
  secret: "",
  uri: "",
};

export { initialAuthState, initialTotpSetup };
export type { Auth, TotpSetup };
