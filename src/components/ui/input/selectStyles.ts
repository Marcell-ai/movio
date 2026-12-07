import type { SelectProps } from "@heroui/react";

export const dropdownSelectClassNames: NonNullable<SelectProps["classNames"]> = {
  trigger: "justify-between gap-2 rounded-lg border border-neutral-800 bg-transparent px-3 py-2",
  innerWrapper: "w-full min-w-0",
  value: "min-w-0 truncate",
  selectorIcon: "static ml-auto shrink-0 text-foreground-500",
};
