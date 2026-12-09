export type TagColor =
  | "blue"
  | "teal"
  | "sky"
  | "emerald"
  | "lime"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "fuchsia"
  | "purple";

export type TaskStatus =
  | "todo"
  | "in_progress"
  | "in_review"
  | "changes_requested"
  | "approved";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type MemberRole = "admin" | "member";

export type ReviewDecision = "comment" | "approved" | "changes_requested" | "in_review";

export interface SpaceMember {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  title: string;
  initials: string;
  avatarColor: TagColor;
  joinedAt: string;
  isOwner?: boolean;
}

export interface SpaceInvitation {
  id: string;
  spaceId: string;
  email: string;
  role: MemberRole;
  note?: string;
  sentAt: string;
  status: "pending" | "accepted";
}

export interface TaskFeedback {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: MemberRole;
  authorInitials: string;
  authorColor: TagColor;
  decision: ReviewDecision;
  message: string;
  createdAt: string;
}

export interface WorkspaceTask {
  id: string;
  spaceId: string;
  moduleId: string;
  title: string;
  description: string;
  color: TagColor;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  collaboratorIds: string[];
  dueDate: string;
  startTime: string;
  endTime: string;
  location?: string;
  feedbacks: TaskFeedback[];
  createdAt: string;
}

export interface SpaceModule {
  id: string;
  spaceId: string;
  name: string;
  description: string;
  color: TagColor;
  leadId: string;
  updatedAt: string;
}

export interface WorkspaceSpace {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: TagColor;
  ownerId: string;
  memberIds: string[];
  createdAt: string;
}
