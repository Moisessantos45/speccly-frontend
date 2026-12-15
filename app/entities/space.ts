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

interface SpaceMemberItem {
  authId: number;
  name: string;
  email: string;
  roleId: number;
  statusId: number;
}

interface InviteMemberForm {
  email: string;
  roleId: number;
}

interface SpacePermissions {
  spaceId: number;
  isOwner: boolean;
  isManager: boolean;
  roleId: number;
  roleName: string;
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

const initialSpacePermissions: SpacePermissions = {
  spaceId: 0,
  isOwner: false,
  isManager: false,
  roleId: 0,
  roleName: "",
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

export type {
  Space,
  FormSpace,
  SpaceMemberItem,
  InviteMemberForm,
  SpacePermissions,
};
export {
  initialFormSpace,
  initialInviteMemberForm,
  initialSpacePermissions,
  SPACE_ROLE_OPTIONS,
  SPACE_STATUS_OPTIONS,
};
