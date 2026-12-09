export interface TagStyleSet {
  label: string;
  card: string;
  pill: string;
  dot: string;
  text: string;
  softBg: string;
}

export const TAG_COLORS: TagColor[] = [
  "emerald",
  "blue",
  "teal",
  "sky",
  "purple",
  "pink",
  "red",
  "orange",
  "yellow",
  "lime",
  "fuchsia",
];

export const TAG_STYLES: Record<TagColor, TagStyleSet> = {
  blue: {
    label: "Azul",
    card: "bg-tag-blue-bg border-tag-blue-border text-tag-blue-fg",
    pill: "bg-tag-blue-pill text-tag-blue-fg",
    dot: "bg-tag-blue-fg",
    text: "text-tag-blue-fg",
    softBg: "bg-tag-blue-bg",
  },
  teal: {
    label: "Turquesa",
    card: "bg-tag-teal-bg border-tag-teal-border text-tag-teal-fg",
    pill: "bg-tag-teal-pill text-tag-teal-fg",
    dot: "bg-tag-teal-fg",
    text: "text-tag-teal-fg",
    softBg: "bg-tag-teal-bg",
  },
  sky: {
    label: "Cielo",
    card: "bg-tag-sky-bg border-tag-sky-border text-tag-sky-fg",
    pill: "bg-tag-sky-pill text-tag-sky-fg",
    dot: "bg-tag-sky-fg",
    text: "text-tag-sky-fg",
    softBg: "bg-tag-sky-bg",
  },
  emerald: {
    label: "Esmeralda",
    card: "bg-tag-emerald-bg border-tag-emerald-border text-tag-emerald-fg",
    pill: "bg-tag-emerald-pill text-tag-emerald-fg",
    dot: "bg-tag-emerald-fg",
    text: "text-tag-emerald-fg",
    softBg: "bg-tag-emerald-bg",
  },
  lime: {
    label: "Lima",
    card: "bg-tag-lime-bg border-tag-lime-border text-tag-lime-fg",
    pill: "bg-tag-lime-pill text-tag-lime-fg",
    dot: "bg-tag-lime-fg",
    text: "text-tag-lime-fg",
    softBg: "bg-tag-lime-bg",
  },
  yellow: {
    label: "Ámbar",
    card: "bg-tag-yellow-bg border-tag-yellow-border text-tag-yellow-fg",
    pill: "bg-tag-yellow-pill text-tag-yellow-fg",
    dot: "bg-tag-yellow-fg",
    text: "text-tag-yellow-fg",
    softBg: "bg-tag-yellow-bg",
  },
  orange: {
    label: "Naranja",
    card: "bg-tag-orange-bg border-tag-orange-border text-tag-orange-fg",
    pill: "bg-tag-orange-pill text-tag-orange-fg",
    dot: "bg-tag-orange-fg",
    text: "text-tag-orange-fg",
    softBg: "bg-tag-orange-bg",
  },
  red: {
    label: "Coral",
    card: "bg-tag-red-bg border-tag-red-border text-tag-red-fg",
    pill: "bg-tag-red-pill text-tag-red-fg",
    dot: "bg-tag-red-fg",
    text: "text-tag-red-fg",
    softBg: "bg-tag-red-bg",
  },
  pink: {
    label: "Rosa",
    card: "bg-tag-pink-bg border-tag-pink-border text-tag-pink-fg",
    pill: "bg-tag-pink-pill text-tag-pink-fg",
    dot: "bg-tag-pink-fg",
    text: "text-tag-pink-fg",
    softBg: "bg-tag-pink-bg",
  },
  fuchsia: {
    label: "Fucsia",
    card: "bg-tag-fuchsia-bg border-tag-fuchsia-border text-tag-fuchsia-fg",
    pill: "bg-tag-fuchsia-pill text-tag-fuchsia-fg",
    dot: "bg-tag-fuchsia-fg",
    text: "text-tag-fuchsia-fg",
    softBg: "bg-tag-fuchsia-bg",
  },
  purple: {
    label: "Violeta",
    card: "bg-tag-purple-bg border-tag-purple-border text-tag-purple-fg",
    pill: "bg-tag-purple-pill text-tag-purple-fg",
    dot: "bg-tag-purple-fg",
    text: "text-tag-purple-fg",
    softBg: "bg-tag-purple-bg",
  },
};

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; color: TagColor; shortLabel: string }
> = {
  todo: { label: "Pendiente", shortLabel: "Pendiente", color: "sky" },
  in_progress: { label: "En progreso", shortLabel: "Progreso", color: "blue" },
  in_review: { label: "En revisión", shortLabel: "Revisión", color: "purple" },
  changes_requested: {
    label: "Cambios solicitados",
    shortLabel: "Cambios",
    color: "orange",
  },
  approved: { label: "Aprobada", shortLabel: "Aprobada", color: "emerald" },
};

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; color: TagColor }
> = {
  low: { label: "Baja", color: "teal" },
  medium: { label: "Media", color: "yellow" },
  high: { label: "Alta", color: "orange" },
  urgent: { label: "Urgente", color: "red" },
};

export const REVIEW_DECISION_META: Record<
  ReviewDecision,
  { label: string; color: TagColor }
> = {
  comment: { label: "Comentario", color: "sky" },
  in_review: { label: "Marcada en revisión", color: "purple" },
  changes_requested: { label: "Solicitó cambios", color: "orange" },
  approved: { label: "Aprobada", color: "emerald" },
};
