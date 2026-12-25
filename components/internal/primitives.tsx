"use client";

import { clsx } from "clsx";
import { createElement, forwardRef, type ElementType } from "react";
import * as R from "radix-ui";
import { GroupRoot } from "./segmented";

// Wrap DOM-bearing parts only. Keep providers, portals, state, event handlers
// and both names of each primitive (e.g. Item and SelectItem) intact.
function themed<T extends object>(source: T, styles: Partial<Record<keyof T, string>>): T {
  const result = { ...source };
  for (const key of Object.keys(styles) as (keyof T)[]) {
    const part = source[key];
    const Styled = forwardRef<unknown, { className?: string }>(
      ({ className, ...props }, ref) =>
        createElement(part as ElementType, { ...props, ref, className: clsx(styles[key], className) }),
    );
    Styled.displayName = String(key);
    for (const alias of Object.keys(result) as (keyof T)[]) {
      if (source[alias] === part) result[alias] = Styled as T[keyof T];
    }
  }
  return result;
}

const dialog = {
  Overlay: "rx-dialog-overlay", Content: "rx-dialog-content",
  Title: "rx-dialog-title", Description: "rx-dialog-description",
};
export const Dialog = /* @__PURE__ */ themed(R.Dialog, dialog);
export const AlertDialog = /* @__PURE__ */ themed(R.AlertDialog, dialog);
export const Popover = /* @__PURE__ */ themed(R.Popover, { Content: "rx-popover-content" });
export const Tooltip = /* @__PURE__ */ themed(R.Tooltip, { Content: "rx-tooltip-content" });
export const DropdownMenu = /* @__PURE__ */ themed(R.DropdownMenu, {
  Content: "rx-menu-content", SubContent: "rx-menu-content", SubTrigger: "rx-menu-item",
  Item: "rx-menu-item", CheckboxItem: "rx-menu-item", RadioItem: "rx-menu-item",
  Separator: "rx-separator", Label: "rx-menu-label",
});
export const Select = /* @__PURE__ */ themed(R.Select, {
  Trigger: "rx-select-trigger", Content: "rx-select-content", Viewport: "rx-select-viewport",
  Item: "rx-select-item", ItemIndicator: "rx-select-indicator", Separator: "rx-separator", Label: "rx-menu-label",
});
export const Checkbox = /* @__PURE__ */ themed(R.Checkbox, { Root: "rx-checkbox" });
export const Switch = /* @__PURE__ */ themed(R.Switch, { Root: "rx-switch", Thumb: "rx-switch-thumb" });
export const RadioGroup = /* @__PURE__ */ themed(R.RadioGroup, {
  Root: "rx-radio-group", Item: "rx-radio", Indicator: "rx-radio-indicator",
});
export const Slider = /* @__PURE__ */ themed(R.Slider, {
  Root: "rx-slider", Track: "rx-slider-track", Thumb: "rx-slider-thumb", Range: "rx-slider-range",
});
export const Label = /* @__PURE__ */ themed(R.Label, { Root: "rx-label" });
export const Tabs = /* @__PURE__ */ themed(R.Tabs, {
  List: "rx-tabs-list", Trigger: "rx-tabs-trigger", Content: "rx-tabs-content",
});
const group = /* @__PURE__ */ themed(R.ToggleGroup, { Item: "rx-toggle-item" });
export const ToggleGroup: typeof R.ToggleGroup = { ...group, Root: GroupRoot, ToggleGroup: GroupRoot };
export const Toggle = /* @__PURE__ */ themed(R.Toggle, { Root: "rx-toggle" });
export const Avatar = /* @__PURE__ */ themed(R.Avatar, {
  Root: "rx-avatar", Image: "rx-avatar-image", Fallback: "rx-avatar-fallback",
});
export const Separator = /* @__PURE__ */ themed(R.Separator, { Root: "rx-separator" });
export { Collapsible } from "radix-ui";
