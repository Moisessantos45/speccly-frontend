<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    initials: string;
    color?: TagColor;
    size?: "xs" | "sm" | "md" | "lg";
    ring?: boolean;
  }>(),
  {
    color: "blue",
    size: "sm",
    ring: false,
  }
);

const sizeClass = computed(() => {
  switch (props.size) {
    case "xs":
      return "size-5 text-[9px]";
    case "sm":
      return "size-7 text-[10px]";
    case "md":
      return "size-8 text-xs";
    case "lg":
      return "size-10 text-sm";
  }
});

const style = computed(() => TAG_STYLES[props.color] ?? TAG_STYLES.blue);
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-full border font-semibold select-none"
    :class="[
      sizeClass,
      style.card,
      ring ? 'ring-2 ring-surface' : '',
    ]"
  >
    {{ initials }}
  </span>
</template>
