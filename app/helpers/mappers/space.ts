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


export { mapperSpace, spaceToJson };