interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

const initialUserState: User = {
  id: 0,
  firstName: "",
  lastName: "",
  email: "",
};

export { initialUserState };
export type { User };
