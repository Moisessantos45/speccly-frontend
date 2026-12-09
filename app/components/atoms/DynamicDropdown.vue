<template>
  <div class="relative w-full text-left">
    <button
      ref="buttonRef"
      @click="toggleDropdown"
      type="button"
      :disabled="disabled"
      :class="[
        'w-full inline-flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium border border-console-border bg-console-surface text-console-text transition-all duration-150 font-inter',
        roundedClass,
        disabled
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer hover:border-console-border-strong hover:bg-console-bg/60',
        currentOption?.buttonClass || '',
      ]"
    >
      <span class="inline-flex items-center gap-2 min-w-0 truncate">
        <component :is="icon" v-if="icon" :size="13" class="shrink-0" />
        <span
          v-else-if="currentOption?.dotClass"
          class="w-1.5 h-1.5 rounded-full shrink-0"
          :class="currentOption.dotClass"
        ></span>
        <span class="truncate">{{ currentOption?.label || defaultLabel }}</span>
      </span>

      <ChevronDown
        :size="13"
        class="text-console-faint shrink-0 transition-transform duration-150"
        :class="{ 'rotate-180': isOpen }"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-40"
        @click="isOpen = false"
      ></div>

      <div
        v-if="isOpen"
        class="fixed mt-1.5 min-w-32 bg-console-surface border border-console-border rounded-xl shadow-lg py-1.5 z-50 animate-fade-in overflow-hidden font-inter"
        :style="dropdownStyle"
      >
        <button
          v-for="option in options"
          :key="option.id"
          type="button"
          @click="selectOption(option)"
          class="w-full text-left px-3 py-2 text-xs hover:bg-console-bg transition-colors flex items-center gap-2"
          :class="
            modelValue === option.id
              ? 'bg-console-primary-soft text-console-primary font-semibold'
              : 'text-console-text font-medium'
          "
        >
          <span
            v-if="option.dotClass"
            class="w-1.5 h-1.5 rounded-full shrink-0"
            :class="option.dotClass"
          ></span>
          <span :class="option.textClass || ''">{{ option.label }}</span>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, type Component } from "vue";
import { ChevronDown } from "lucide-vue-next";
import type { DropdownOption } from "@/entities/index";

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    options: DropdownOption[];
    disabled?: boolean;
    defaultLabel?: string;
    icon?: Component;
    align?: "left" | "right";
    roundedClass?: string;
  }>(),
  {
    defaultLabel: "Seleccionar...",
    disabled: false,
    align: "left",
    roundedClass: "rounded-lg",
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string | number): void;
  (e: "change", value: string | number): void;
}>();

const isOpen = ref(false);
const buttonRef = ref<HTMLElement | null>(null);
const dropdownStyle = ref({
  top: "0px",
  left: "auto",
  right: "auto",
  width: "auto",
});

const currentOption = computed(
  () =>
    props.options.find((o) => o.id === props.modelValue) || props.options[0],
);

const selectOption = (option: DropdownOption) => {
  isOpen.value = false;
  emit("update:modelValue", option.id);
  emit("change", option.id);
};

const toggleDropdown = () => {
  if (props.disabled) return;

  if (!isOpen.value) {
    const rect = buttonRef.value?.getBoundingClientRect();
    if (rect) {
      if (props.align === "right") {
        dropdownStyle.value = {
          top: `${rect.bottom + 6}px`,
          right: `${window.innerWidth - rect.right}px`,
          left: "auto",
          width: `${rect.width}px`,
        };
      } else {
        dropdownStyle.value = {
          top: `${rect.bottom + 6}px`,
          left: `${rect.left}px`,
          right: "auto",
          width: `${rect.width}px`,
        };
      }
    }
  }
  isOpen.value = !isOpen.value;
};
</script>
