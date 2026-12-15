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

interface SpaceDashboardStats {
  totalTasks: number;
  inProgress: number;
  pendingReview: number;
  done: number;
}

interface SpaceDashboardReviewItem {
  id: number;
  submissionId: number;
  title: string;
  sectionId: number;
  sectionSlug: string;
  sectionName: string;
  statusId: number;
  assigneeId: number | null;
  assigneeName: string;
  dueDate: string;
  color: string;
}

interface SpaceDashboardSectionItem {
  id: number;
  slug: string;
  name: string;
  color: string;
  progress: number;
  totalTasks: number;
}

interface SpaceDashboardUpcomingItem {
  id: number;
  submissionId: number;
  title: string;
  sectionId: number;
  sectionSlug: string;
  sectionName: string;
  statusId: number;
  dueDate: string;
  color: string;
}

interface SpaceDashboardTeamMember {
  authId: number;
  name: string;
  email: string;
  roleId: number;
  roleName: string;
}

interface SpaceDashboard {
  stats: SpaceDashboardStats;
  reviewQueue: {
    total: number;
    items: SpaceDashboardReviewItem[];
  };
  sections: {
    total: number;
    items: SpaceDashboardSectionItem[];
  };
  upcomingTasks: SpaceDashboardUpcomingItem[];
  team: {
    total: number;
    members: SpaceDashboardTeamMember[];
  };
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

const initialSpaceDashboard: SpaceDashboard = {
  stats: {
    totalTasks: 0,
    inProgress: 0,
    pendingReview: 0,
    done: 0,
  },
  reviewQueue: {
    total: 0,
    items: [],
  },
  sections: {
    total: 0,
    items: [],
  },
  upcomingTasks: [],
  team: {
    total: 0,
    members: [],
  },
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
  SpaceDashboardStats,
  SpaceDashboardReviewItem,
  SpaceDashboardSectionItem,
  SpaceDashboardUpcomingItem,
  SpaceDashboardTeamMember,
  SpaceDashboard,
};
export {
  initialFormSpace,
  initialInviteMemberForm,
  initialSpacePermissions,
  initialSpaceDashboard,
  SPACE_ROLE_OPTIONS,
  SPACE_STATUS_OPTIONS,
};
