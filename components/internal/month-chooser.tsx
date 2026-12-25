import { useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useDayPicker, type MonthCaptionProps } from "react-day-picker";
import { Button } from "../Button";
import { Select } from "./primitives";
import type { datePicker } from "./labels";
import styles from "./date-picker.module.css";

// Keep the month grid in the same panel. Navigation never commits a day.
export function MonthChooser({ messages, calendarMonth, displayIndex, children, ...caption }:
  MonthCaptionProps & { messages: typeof datePicker }) {
  const { goToMonth, dayPickerProps: { startMonth, endMonth }, labels, formatters } = useDayPicker();
  const [year, setYear] = useState<number>();
  const returnFocus = useRef(false);
  const date = calendarMonth.date;
  const first = startMonth?.getFullYear() ?? 1900;
  const last = endMonth?.getFullYear() ?? 2100;

  if (year === undefined) {
    return <div {...caption}>
      <Button size="sm" variant="ghost" aria-label={messages.chooseMonthYear(formatters.formatCaption(date))}
        ref={button => {
          if (button && returnFocus.current) {
            button.focus({ preventScroll: true });
            returnFocus.current = false;
          }
        }}
        onClick={() => setYear(date.getFullYear())}>
        {children}
      </Button>
    </div>;
  }

  return <div {...caption}>
    <div className={styles.chooser}>
      <div className={styles.year}>
        <Button size="icon-sm" variant="ghost" aria-label={messages.previousYear} disabled={year <= first}
          onClick={() => setYear(year - 1)}><ChevronLeft /></Button>
        <Select.Root value={String(year)} onValueChange={v => setYear(Number(v))}>
          <Select.Trigger autoFocus data-size="sm" aria-label={labels.labelYearDropdown()}>
            <Select.Value /><Select.Icon><ChevronDown aria-hidden /></Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content aria-label={labels.labelYearDropdown()} className={styles.years} position="popper" align="center" sideOffset={4} collisionPadding={10}>
              <Select.Viewport>
                {Array.from({ length: last - first + 1 }, (_, i) => String(first + i)).map(value =>
                  <Select.Item value={value} key={value}>
                    <Select.ItemText>{value}</Select.ItemText>
                    <Select.ItemIndicator><Check size={14} aria-hidden /></Select.ItemIndicator>
                  </Select.Item>)}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
        <Button size="icon-sm" variant="ghost" aria-label={messages.nextYear} disabled={year >= last}
          onClick={() => setYear(year + 1)}><ChevronRight /></Button>
      </div>
      <div className={styles.months} role="group" aria-label={labels.labelMonthDropdown()}>
        {Array.from({ length: 12 }, (_, month) => {
          const item = new Date(year, month, 1);
          const disabled = (startMonth && item < new Date(first, startMonth.getMonth(), 1))
            || (endMonth && item > endMonth);
          const current = year === date.getFullYear() && month === date.getMonth();
          return <Button key={month} size="sm" variant={current ? "secondary" : "ghost"}
            aria-current={current ? "date" : undefined} disabled={disabled}
            onClick={() => {
              returnFocus.current = true;
              goToMonth(new Date(year, month - displayIndex, 1));
              setYear(undefined);
            }}>{formatters.formatMonthDropdown(item)}</Button>;
        })}
      </div>
    </div>
  </div>;
}
