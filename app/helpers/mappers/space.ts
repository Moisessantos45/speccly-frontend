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

export { mapperSpace, mapperSpaceMember, mapperSpacePermissions, spaceToJson };
