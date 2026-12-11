const mapperSection = (data: Record<string, unknown>): Section => {
  return {
    id: getNumber(data.id),
    slug: getString(data.slug),
    spaceId: getNumber(data.space_id),
    statusId: getNumber(data.status_id),
    name: getString(data.name),
    description: getString(data.description),
    position: getNumber(data.position, 1),
    color: getString(data.color, "#191919"),
    progress: getNumber(data.progress),
    totalTasks: getNumber(data.total_tasks),
  };
};

const sectionCreateToJson = (
  section: FormSection,
): Record<string, unknown> => {
  return {
    name: section.name.trim(),
    description: section.description.trim(),
    status_id: Number(section.statusId),
    position: Number(section.position),
    color: section.color.trim(),
  };
};

const sectionUpdateToJson = (
  section: Partial<FormSection>,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};

  if (section.name?.trim()) {
    payload.name = section.name.trim();
  }
  if (section.description !== undefined) {
    payload.description = section.description.trim();
  }
  if (section.position !== undefined && Number(section.position) >= 0) {
    payload.position = Number(section.position);
  }
  if (section.color?.trim()) {
    payload.color = section.color.trim();
  }

  return payload;
};

export { mapperSection, sectionCreateToJson, sectionUpdateToJson };
