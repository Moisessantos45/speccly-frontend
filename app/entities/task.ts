interface TaskListItem {
  id: number;
  sectionSlug: string
  submissionId: number;
  executionModeName: string
  assigneeId: number | null;
  statusName: string
  statusId: number
  title: string;
  description: string;
  assigneeName: string;
  dueDate: string;
  sectionId: number;
}

interface TaskSubmission {
  id: number;
  taskId: number;
  assigneeId: number | null;
  statusId: number;
  content: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  memberIds: number[];
}

interface TaskDetail {
  id: number;
  spaceId: number;
  sectionId: number;
  createdBy: number;
  executionModeId: number;
  title: string;
  description: string;
  requiresReview: boolean;
  dueDate: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  submissions: TaskSubmission[];
}

interface SubmissionComment {
  id: number;
  submissionId: number;
  authorId: number;
  authorName: string;
  content: string;
  createdAt: string;
}

interface FormTask {
  id?: number;
  sectionId: number;
  executionModeId: number;
  title: string;
  description: string;
  requiresReview: boolean;
  dueDate: string;
  color: string;
  assigneeIds: number[];
}

interface TaskPagination extends Pagination {
  sectionId?: number;
  statusId?: number;
  assigneeId?: number;
}

type CalendarViewMode = "day" | "week" | "month";

interface CalendarTaskMember {
  authId: number;
  name: string;
}

interface CalendarTaskItem {
  id: number;
  submissionId: number;
  sectionId: number;
  sectionSlug: string;
  sectionName: string;
  executionModeId: number;
  statusId: number;
  title: string;
  color: string;
  dueDate: string;
  assigneeId: number | null;
  assigneeName: string | null;
  members: CalendarTaskMember[];
}

interface CalendarQueryParams {
  startDate: string;
  endDate: string;
  view?: CalendarViewMode;
  sectionId?: number;
  statusId?: number;
  assigneeId?: number;
  search?: string;
}

interface CalendarResponse {
  range: {
    startDate: string;
    endDate: string;
  };
  total: number;
  items: CalendarTaskItem[];
}

const initialFormTask: FormTask = {
  sectionId: 0,
  executionModeId: 1,
  title: "",
  description: "",
  requiresReview: true,
  dueDate: "",
  color: "#191919",
  assigneeIds: [],
};

const initialTaskPagination: TaskPagination = {
  total: 0,
  totalPages: 1,
  page: 1,
  pageSize: 10,
  sectionId: undefined,
  statusId: undefined,
  assigneeId: undefined,
};

const SUBMISSION_STATUS_DOT: Record<number, string> = {
  1: "bg-ink-muted",
  2: "bg-tag-sky-fg",
  3: "bg-tag-purple-fg",
  4: "bg-tag-teal-fg",
  5: "bg-tag-blue-fg",
  6: "bg-tag-fuchsia-fg",
  7: "bg-tag-orange-fg",
  8: "bg-tag-emerald-fg",
  9: "bg-tag-red-fg",
};

const SUBMISSION_STATUS_LABELS: Record<number, string> = {
  1: "Pendiente",
  2: "En diseño",
  3: "Revisión de diseño",
  4: "Listo para desarrollo",
  5: "En progreso",
  6: "Revisión de código",
  7: "Cambios solicitados",
  8: "Completada",
  9: "Cancelada",
};

export type {
  TaskListItem,
  TaskSubmission,
  TaskDetail,
  SubmissionComment,
  FormTask,
  TaskPagination,
  CalendarViewMode,
  CalendarTaskMember,
  CalendarTaskItem,
  CalendarQueryParams,
  CalendarResponse,
};
export {
  initialFormTask,
  initialTaskPagination,
  SUBMISSION_STATUS_DOT,
  SUBMISSION_STATUS_LABELS,
};
