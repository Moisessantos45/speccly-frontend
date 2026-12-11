interface Section {
  id: number;
  slug: string;
  spaceId: number;
  statusId: number;
  name: string;
  description: string;
  position: number;
  color: string;
  progress: number;
  totalTasks: number;
}

interface FormSection {
  id?: number;
  name: string;
  description: string;
  statusId: number;
  position: number;
  color: string;
}

const initialFormSection: FormSection = {
  name: "",
  description: "",
  statusId: 0,
  position: 1,
  color: "#191919",
};

export type { Section, FormSection };
export { initialFormSection };
