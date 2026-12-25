import { useMemo, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { DayPicker, getDefaultClassNames, type ChevronProps, type DateRange, type MonthCaptionProps } from "react-day-picker";
import { DateTime } from "luxon";
import { clsx } from "clsx";
import type { DatePickerProps } from "../DatePicker";
import { dayKey, dayOf, inZone, type Settings } from "./date-values";
import { MonthChooser } from "./month-chooser";
import styles from "./date-picker.module.css";

const desktop = "(min-width: 48rem)";
function subscribe(resize: () => void) {
  const media = window.matchMedia(desktop);
  media.addEventListener("change", resize);
  return () => media.removeEventListener("change", resize);
}
function Chevron({ orientation, style, className }: ChevronProps) {
  const Icon = orientation === "left" ? ChevronLeft : orientation === "right" ? ChevronRight : ChevronDown;
  return <Icon aria-hidden size={16} className={className} style={style} />;
}

type GridProps = Pick<DatePickerProps, "calendarProps" | "yearMonthNavigation" | "initialCalendarDate"> & {
  settings: Settings;
  dates: DateRange;
  singleClickRangeSelection?: boolean;
  onPick: (next: DateRange) => void;
};

export function DateGrid({ settings: s, dates, onPick, calendarProps, yearMonthNavigation, initialCalendarDate, singleClickRangeSelection }: GridProps) {
  const wide = useSyncExternalStore(subscribe, () => matchMedia(desktop).matches, () => false);
  const [hover, setHover] = useState<Date>();
  const first = s.min ? dayOf(inZone(s.min, s).toISODate() ?? "") : undefined;
  const last = s.max ? dayOf(inZone(s.max, s).toISODate() ?? "") : undefined;
  const sameMonth = first && last && dayKey(first).slice(0, 7) === dayKey(last).slice(0, 7);
  const months = wide && s.range && !sameMonth ? 2 : 1;
  const pickingEnd = s.range && dates.from && !dates.to;
  const limit = dates.from && pickingEnd && s.maxRangeDays
    ? new Date(dates.from.getFullYear(), dates.from.getMonth(), dates.from.getDate() + s.maxRangeDays - 1, 12)
    : undefined;
  const end = limit && (!last || limit < last) ? limit : last;
  const disabled = (d: Date) => !!((first && dayKey(d) < dayKey(first)) || (end && dayKey(d) > dayKey(end)));
  const now = dayOf(DateTime.now().setZone(s.timeZone).toISODate() ?? "");
  const dayLabel = new Intl.DateTimeFormat(s.locale, { dateStyle: "full" });
  const heading = new Intl.DateTimeFormat(s.locale, { month: "long", year: "numeric" });
  const monthLabel = new Intl.DateTimeFormat(s.locale, { month: "short" });
  const weekday = new Intl.DateTimeFormat(s.locale, { weekday: "short" });
  const classNames = getDefaultClassNames();
  for (const name of Object.keys(calendarProps?.classNames ?? {}) as (keyof typeof classNames)[]) {
    classNames[name] = clsx(classNames[name], calendarProps?.classNames?.[name]);
  }
  const MonthCaption = useMemo(() => (props: MonthCaptionProps) =>
    <MonthChooser {...props} messages={s.labels} />, [s.labels]);
  const common = {
    ...calendarProps, classNames, className: clsx(styles.grid, calendarProps?.className),
    components: { Chevron, ...(yearMonthNavigation && { MonthCaption }), ...calendarProps?.components },
    formatters: {
      formatCaption: (date: Date) => heading.format(date),
      formatMonthDropdown: (date: Date) => monthLabel.format(date),
      formatWeekdayName: (date: Date) => weekday.format(date),
      ...calendarProps?.formatters,
    },
    labels: {
      labelDayButton: dayLabel.format,
      ...(!calendarProps?.locale && {
        labelGrid: heading.format,
        labelGridcell: dayLabel.format,
        labelWeekday: new Intl.DateTimeFormat(s.locale, { weekday: "long" }).format,
      }),
      ...calendarProps?.labels,
    },
    defaultMonth: dates.from ?? dayOf(initialCalendarDate) ?? now,
    today: now, disabled, numberOfMonths: months,
    startMonth: first ?? (yearMonthNavigation ? new Date(1900, 0) : undefined),
    endMonth: last ?? (yearMonthNavigation ? new Date(2100, 11) : undefined),
  };
  if (!s.range) {
    return <DayPicker {...common} mode="single" required selected={dates.from} onSelect={from => onPick({ from })} />;
  }
  const preview = pickingEnd && hover && dates.from && hover >= dates.from ? { from: dates.from, to: hover } : dates;
  return (
    <DayPicker {...common} mode="range" required selected={preview}
      onDayMouseEnter={(d, state) => { if (pickingEnd && !state.disabled) setHover(d); }}
      onDayMouseLeave={() => setHover(undefined)}
      onSelect={(_, date) => {
        setHover(undefined);
        if (singleClickRangeSelection) onPick({ from: date, to: date });
        else if (!dates.from || dates.to || dayKey(date) < dayKey(dates.from)) onPick({ from: date });
        else onPick({ from: dates.from, to: date });
      }}
    />
  );
}
