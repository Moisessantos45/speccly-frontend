const mapperSpace = (data: Record<string, unknown>): Space => {
  return {
    id: getNumber(data.id),
    slug: getString(data.slug),
    name: getString(data.name),
    description: getString(data.description),
    spaceTypeId: getNumber(data.space_type_id),
    color: getString(data.color),
    totalSections: getNumber(data.total_sections),
    totalMembers: getNumber(data.total_members),
    totalTasks: getNumber(data.total_tasks),
    membersNames: serializeToJson<string>(data.members_names, []),
  };
};

const mapperSpaceMember = (data: Record<string, unknown>): SpaceMemberItem => {
  const firstName = getString(data.first_name);
  const lastName = getString(data.last_name);
  const fullName =
    getString(data.name) ||
    `${firstName} ${lastName}`.trim() ||
    getString(data.email);

  return {
    authId: getNumber(data.auth_id || data.member_auth_id || data.id),
    name: fullName,
    email: getString(data.email),
    roleId: getNumber(data.role_id, 3),
    statusId: getNumber(data.status_id, 1),
  };
};

const mapperSpacePermissions = (
  data: Record<string, unknown>,
): SpacePermissions => {
  return {
    spaceId: getNumber(data.space_id),
    isOwner: Boolean(data.is_owner),
    isManager: Boolean(data.is_manager),
    roleId: getNumber(data.role_id),
    roleName: getString(data.role_name),
  };
};

const mapperSpaceDashboard = (
  data: Record<string, unknown>,
): SpaceDashboard => {
  const rawStats = (data.stats ?? {}) as Record<string, unknown>;
  const rawReview = (data.review_queue ?? {}) as Record<string, unknown>;
  const rawReviewItems = Array.isArray(rawReview.items) ? rawReview.items : [];
  const rawSections = (data.sections ?? {}) as Record<string, unknown>;
  const rawSectionItems = Array.isArray(rawSections.items)
    ? rawSections.items
    : [];
  const rawUpcoming = Array.isArray(data.upcoming_tasks)
    ? data.upcoming_tasks
    : [];
  const rawTeam = (data.team ?? {}) as Record<string, unknown>;
  const rawTeamMembers = Array.isArray(rawTeam.members) ? rawTeam.members : [];

  return {
    stats: {
      totalTasks: getNumber(rawStats.total_tasks),
      inProgress: getNumber(rawStats.in_progress),
      pendingReview: getNumber(rawStats.pending_review),
      done: getNumber(rawStats.done),
    },
    reviewQueue: {
      total: getNumber(rawReview.total),
      items: rawReviewItems.map((entry) => {
        const item = entry as Record<string, unknown>;
        const rawAssignee = item.assignee_id;
        return {
          id: getNumber(item.id),
          submissionId: getNumber(item.submission_id),
          title: getString(item.title),
          sectionId: getNumber(item.section_id),
          sectionSlug: getString(item.section_slug),
          sectionName: getString(item.section_name),
          statusId: getNumber(item.status_id, 1),
          assigneeId:
            rawAssignee === null || rawAssignee === undefined
              ? null
              : getNumber(rawAssignee),
          assigneeName: getString(item.assignee_name),
          dueDate: getString(item.due_date),
          color: getString(item.color, "#191919"),
        };
      }),
    },
    sections: {
      total: getNumber(rawSections.total),
      items: rawSectionItems.map((entry) => {
        const item = entry as Record<string, unknown>;
        return {
          id: getNumber(item.id),
          slug: getString(item.slug),
          name: getString(item.name),
          color: getString(item.color, "#191919"),
          progress: getNumber(item.progress),
          totalTasks: getNumber(item.total_tasks),
        };
      }),
    },
    upcomingTasks: rawUpcoming.map((entry) => {
      const item = entry as Record<string, unknown>;
      return {
        id: getNumber(item.id),
        submissionId: getNumber(item.submission_id),
        title: getString(item.title),
        sectionId: getNumber(item.section_id),
        sectionSlug: getString(item.section_slug),
        sectionName: getString(item.section_name),
        statusId: getNumber(item.status_id, 1),
        dueDate: getString(item.due_date),
        color: getString(item.color, "#191919"),
      };
    }),
    team: {
      total: getNumber(rawTeam.total),
      members: rawTeamMembers.map((entry) => {
        const item = entry as Record<string, unknown>;
        return {
          authId: getNumber(item.auth_id),
          name: getString(item.name) || getString(item.email),
          email: getString(item.email),
          roleId: getNumber(item.role_id, 3),
          roleName: getString(item.role_name),
        };
      }),
    },
  };
};

const spaceToJson = (space: Partial<Space>): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};

  if (space.name?.trim()) {
    payload.name = space.name.trim();
  }
  if (space.description?.trim()) {
    payload.description = space.description.trim();
  }
  if (space.spaceTypeId) {
    payload.space_type_id = space.spaceTypeId;
  }
  if (space.color?.trim()) {
    payload.color = space.color.trim();
  }

  return payload;
};

export {
  mapperSpace,
  mapperSpaceMember,
  mapperSpacePermissions,
  mapperSpaceDashboard,
  spaceToJson,
};
