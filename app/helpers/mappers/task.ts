const mapperTaskListItem = (data: Record<string, unknown>): TaskListItem => {
  const rawAssignee = data.assignee_id;
  return {
    id: getNumber(data.id),
    sectionSlug: getString(data.section_slug),
    submissionId: getNumber(data.submission_id),
    executionModeName: getString(data.execution_mode_name),
    assigneeId:
      rawAssignee === null || rawAssignee === undefined
        ? null
        : getNumber(rawAssignee),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    title: getString(data.title),
    description: getString(data.description),
    assigneeName: getString(data.assignee_name),
    dueDate: getString(data.due_date),
    sectionId: getNumber(data.section_id),
  };
};

const mapperTaskSubmission = (
  data: Record<string, unknown>,
): TaskSubmission => {
  const rawAssignee = data.assignee_id;
  const rawMembers = Array.isArray(data.member_ids) ? data.member_ids : [];
  return {
    id: getNumber(data.id),
    taskId: getNumber(data.task_id),
    assigneeId:
      rawAssignee === null || rawAssignee === undefined
        ? null
        : getNumber(rawAssignee),
    statusId: getNumber(data.status_id, 1),
    content: getString(data.content),
    submittedAt: data.submitted_at ? getString(data.submitted_at) : null,
    reviewedAt: data.reviewed_at ? getString(data.reviewed_at) : null,
    memberIds: rawMembers.map((id) => getNumber(id)).filter((id) => id > 0),
  };
};

const mapperTaskDetail = (data: Record<string, unknown>): TaskDetail => {
  const rawSubmissions = Array.isArray(data.submissions)
    ? data.submissions
    : [];
  return {
    id: getNumber(data.id),
    spaceId: getNumber(data.space_id),
    sectionId: getNumber(data.section_id),
    createdBy: getNumber(data.created_by),
    executionModeId: getNumber(data.execution_mode_id, 1),
    title: getString(data.title),
    description: getString(data.description),
    requiresReview: Boolean(data.requires_review),
    dueDate: getString(data.due_date),
    color: getString(data.color, "#191919"),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
    submissions: rawSubmissions.map((item) =>
      mapperTaskSubmission(item as Record<string, unknown>),
    ),
  };
};

const mapperSubmissionComment = (
  data: Record<string, unknown>,
): SubmissionComment => {
  return {
    id: getNumber(data.id),
    submissionId: getNumber(data.submission_id),
    authorId: getNumber(data.author_id),
    authorName: getString(data.author_name),
    content: getString(data.content),
    createdAt: getString(data.created_at),
  };
};

const mapperCalendarTaskItem = (
  data: Record<string, unknown>,
): CalendarTaskItem => {
  const rawAssignee = data.assignee_id;
  const rawMembers = Array.isArray(data.members) ? data.members : [];
  return {
    id: getNumber(data.id),
    submissionId: getNumber(data.submission_id),
    sectionId: getNumber(data.section_id),
    sectionSlug: getString(data.section_slug),
    sectionName: getString(data.section_name),
    executionModeId: getNumber(data.execution_mode_id, 1),
    statusId: getNumber(data.status_id, 1),
    title: getString(data.title),
    color: getString(data.color, "#191919"),
    dueDate: getString(data.due_date),
    assigneeId:
      rawAssignee === null || rawAssignee === undefined
        ? null
        : getNumber(rawAssignee),
    assigneeName:
      data.assignee_name === null || data.assignee_name === undefined
        ? null
        : getString(data.assignee_name),
    members: rawMembers.map((entry) => {
      const m = entry as Record<string, unknown>;
      return {
        authId: getNumber(m.auth_id),
        name: getString(m.name),
      };
    }),
  };
};

const mapperCalendarResponse = (
  data: Record<string, unknown>,
): CalendarResponse => {
  const rawRange = (data.range ?? {}) as Record<string, unknown>;
  const rawItems = Array.isArray(data.items) ? data.items : [];
  return {
    range: {
      startDate: getString(rawRange.start_date),
      endDate: getString(rawRange.end_date),
    },
    total: getNumber(data.total),
    items: rawItems.map((entry) =>
      mapperCalendarTaskItem(entry as Record<string, unknown>),
    ),
  };
};

const taskCreateToJson = (task: FormTask): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    execution_mode_id: Number(task.executionModeId),
    title: task.title.trim(),
    requires_review: Boolean(task.requiresReview),
    assignee_ids: task.assigneeIds.map((id) => Number(id)).filter((id) => id > 0),
  };

  if (task.sectionId > 0) {
    payload.section_id = Number(task.sectionId);
  }
  if (task.description.trim()) {
    payload.description = task.description.trim();
  }
  if (task.dueDate.trim()) {
    payload.due_date = task.dueDate.trim();
  }
  if (task.color.trim()) {
    payload.color = task.color.trim();
  }

  return payload;
};

const taskUpdateToJson = (task: Partial<FormTask>): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};

  if (task.title?.trim()) {
    payload.title = task.title.trim();
  }
  if (task.description !== undefined) {
    payload.description = task.description.trim();
  }
  if (task.sectionId !== undefined) {
    payload.section_id = Number(task.sectionId);
  }
  if (task.requiresReview !== undefined) {
    payload.requires_review = Boolean(task.requiresReview);
  }
  if (task.dueDate !== undefined) {
    payload.due_date = task.dueDate.trim();
  }
  if (task.color?.trim()) {
    payload.color = task.color.trim();
  }

  return payload;
};

export {
  mapperTaskListItem,
  mapperTaskSubmission,
  mapperTaskDetail,
  mapperSubmissionComment,
  mapperCalendarTaskItem,
  mapperCalendarResponse,
  taskCreateToJson,
  taskUpdateToJson,
};
