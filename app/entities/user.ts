interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  avatarURL: string;
}

const initialUserState: User = {
  id: 0,
  firstName: "",
  lastName: "",
  email: "",
  avatarURL: "",
};

export { initialUserState };
export type { User };
