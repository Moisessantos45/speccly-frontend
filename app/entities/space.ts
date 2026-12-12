interface Space {
  id: number;
  slug: string;
  spaceTypeId: number;
  name: string;
  description: string;
  color: string;
  ownerName: string;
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

interface SpaceMemberItem {
  id: number;
  authId: number;
  name: string;
  email: string;
  roleName: string;
  roleId: number;
  statusId: number;
  joinedAt: string;
}

interface InviteMemberForm {
  email: string;
  roleId: number;
}

const initialFormSpace: FormSpace = {
  name: "",
  description: "",
  spaceTypeId: 0,
  color: "#000000",
};

const initialInviteMemberForm: InviteMemberForm = {
  email: "",
  roleId: 3,
};

const SPACE_ROLE_OPTIONS: BaseDropdownOption[] = [
  { id: 1, label: "Tech Lead" },
  { id: 2, label: "Developer" },
  { id: 3, label: "Member" },
];

const SPACE_STATUS_OPTIONS: BaseDropdownOption[] = [
  { id: 1, label: "Pendiente" },
  { id: 2, label: "Activo" },
  { id: 3, label: "Inactivo" },
];

export type { Space, FormSpace, SpaceMemberItem, InviteMemberForm };
export {
  initialFormSpace,
  initialInviteMemberForm,
  SPACE_ROLE_OPTIONS,
  SPACE_STATUS_OPTIONS,
};
