interface Space {
  id: number;
  slug: string;
  spaceTypeId: number;
  name: string;
  description: string;
  color: string;
  totalSections: number;
  totalMembers: number;
  totalTasks: number;
  membersNames: string[];
}

interface FormSpace {
  id?: number;
  name: string;
  description: string;
  spaceTypeId: number;
  color: string;
}

const initialFormSpace: FormSpace = {
  name: "",
  description: "",
  spaceTypeId: 0,
  color: "#000000",
};

export type { Space, FormSpace };
export { initialFormSpace };
