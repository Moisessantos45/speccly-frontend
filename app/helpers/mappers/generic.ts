const mapperGeneric = (data: Record<string, unknown>): BaseEntity => {
  return {
    id: getNumber(data.id),
    name: getString(data.name),
  };
};

const mapperGenericDropdownOption = (
  data: Record<string, unknown>,
): BaseDropdownOption => {
  return {
    id: getNumber(data.id),
    label: getString(data.name),
  };
};

const transformToDropdownOptions = (
  data: BaseDropdownOption[],
): BaseDropdownOption[] => {
  return [
    {
      id: 0,
      label: "Ninguno",
    },
    ...data,
  ];
};

export { mapperGeneric, mapperGenericDropdownOption, transformToDropdownOptions };
