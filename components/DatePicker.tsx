"use client";

import type { ComponentProps, ReactNode } from "react";
import type { PropsBase } from "react-day-picker";
import type { Popover } from "./internal/primitives";
import type { datePicker } from "./internal/labels";
import { Picker } from "./internal/date-picker";
import type { Button } from "./Button";

// ISO date or local date-time. With timeZone, date-times include a UTC offset. Clear emits null.
export type DateRangeValue = [start: string, end: string];
type Trigger = Omit<ComponentProps<typeof Button>, "asChild" | "type" | "children" | "value" | "defaultValue" | "onChange">;
export type DatePickerProps<T = string> = Trigger & {
  value?: T | null;
  defaultValue?: T | null;
  onValueChange?: (value: T | null) => void;
  min?: string;
  max?: string;
  initialCalendarDate?: string;
  yearMonthNavigation?: boolean;
  locale?: string;
  /** Override built-in text. Use calendarProps.locale for the calendar’s own language. */
  labels?: Partial<typeof datePicker>;
  triggerDateFormat?: string;
  triggerShowIcon?: boolean;
  clearable?: boolean;
  placeholder?: string;
  presets?: readonly { label: string; value: T | (() => T) }[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  // Button props style the trigger. These reach the popover and calendar parts.
  contentProps?: Omit<ComponentProps<typeof Popover.Content>, "children" | "asChild">;
  calendarProps?: Pick<PropsBase, "className" | "classNames" | "styles" | "components" |
    "dir" | "weekStartsOn" | "locale" | "labels" | "formatters" | "fixedWeeks" | "showOutsideDays">;
  popoverFooter?: ReactNode;
};
export type DateRangePickerProps = DatePickerProps<DateRangeValue> & {
  maxRangeDays?: number;
  singleClickRangeSelection?: boolean;
};
export type TimeOptions = {
  timeZone?: string;
  hourCycle?: "h12" | "h23";
  ambiguousTimePolicy?: "earlier" | "later" | "reject";
  precision?: "minute" | "second";
};

export function DatePicker(props: DatePickerProps) {
  return <Picker {...props} range={false} timed={false} />;
}
export function DateRangePicker(props: DateRangePickerProps) {
  return <Picker {...props} range timed={false} />;
}
export function DateTimePicker(props: DatePickerProps & TimeOptions) {
  return <Picker {...props} range={false} timed />;
}
export function DateTimeRangePicker(props: DateRangePickerProps & TimeOptions) {
  return <Picker {...props} range timed />;
}
