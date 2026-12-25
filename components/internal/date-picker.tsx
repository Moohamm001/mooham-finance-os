import { useId, useMemo, useState } from "react";
import { CalendarDays, ChevronDown, Check } from "lucide-react";
import { clsx } from "clsx";
import type { DateRange } from "react-day-picker";
import { Popover } from "./primitives";
import { Button } from "../Button";
import { Input } from "../Input";
import type { DatePickerProps, DateRangePickerProps, TimeOptions } from "../DatePicker";
import { datePicker } from "./labels";
import { DateGrid } from "./date-grid";
import { TimeColumns } from "./time-columns";
import { dayKey, dayOf, display, inputTime, localValue, parts, resolve, type Settings, type Selection } from "./date-values";
import styles from "./date-picker.module.css";

type Props = TimeOptions & { timed: boolean } & (
  | ({ range: false; maxRangeDays?: never; singleClickRangeSelection?: never } & DatePickerProps)
  | ({ range: true } & DateRangePickerProps)
);

type EditorProps = Pick<Props, "clearable" | "presets" | "popoverFooter" | "initialCalendarDate" |
  "calendarProps" | "singleClickRangeSelection" | "yearMonthNavigation"> & {
  current: Selection;
  settings: Settings;
  commit: (value: Selection) => void;
};

function Editor({ current, settings: s, commit, clearable, presets, popoverFooter, ...grid }: EditorProps) {
  const [first, last] = parts(current, s);
  const [dates, setDates] = useState<DateRange>(() => ({
    from: dayOf(first?.toISODate() ?? ""), to: dayOf(last?.toISODate() ?? ""),
  }));
  const [times, setTimes] = useState(() => [
    inputTime(first, s, s.range ? "00:00:00" : "09:00:00"),
    inputTime(last, s, "23:59:59"),
  ]);
  const [choices] = useState(() => presets?.map(p => {
    const value = typeof p.value === "function" ? p.value() : p.value;
    const raw = parts(value, s).map(d => d ? localValue(d, s) : "");
    return { label: p.label, value: resolve(raw, s, value).value };
  }));
  const errorId = useId();
  const timeRange = s.range && s.timed;

  function selection({ from, to }: DateRange) {
    if (!from || (s.range && !to)) return { value: null, error: "" };
    const raw = (to ? [from, to] : [from]).map((d, i) => dayKey(d) + (s.timed ? "T" + times[i] : ""));
    return resolve(raw, s, current, s.timed && !s.range);
  }

  function pick(next: DateRange) {
    setDates(next);
    const { value } = selection(next);
    if (!timeRange && value) commit(value);
  }

  const draft = selection(dates);
  const { error } = draft;
  const prompt = s.range && dates.from && !dates.to ? s.labels.chooseEnd : "";

  return <>
    <div className={styles.body}>
      {!!choices?.length && <div role="group" aria-label={s.labels.presets} className={styles.presets}>
        {choices.map(({ label, value }) => {
          const active = !!value && String(value) === String(current);
          return <Button key={label} variant="ghost" size="sm" aria-pressed={active}
            disabled={!value} onClick={() => commit(value)}>
            {label}{active && <Check aria-hidden />}
          </Button>;
        })}
      </div>}
      <DateGrid {...grid} settings={s} dates={dates} onPick={pick} />
    </div>
    {timeRange && <div className={styles.timeBar}>
      {[s.labels.startTime, s.labels.endTime].map((label, i) => (
        <label key={label}>{label}
          <Input type="time" step={s.precision === "second" ? 1 : 60} value={times[i]}
            aria-invalid={!!error} aria-describedby={error ? errorId : undefined}
            onChange={e => setTimes(times.map((t, j) => i === j ? e.target.value : t))} />
        </label>
      ))}
    </div>}
    {error && <p id={errorId} role="alert" className={styles.error}>{error}</p>}
    {popoverFooter}
    {(clearable || timeRange) ? <div className={styles.actions}>
      {clearable && <Button size="sm" variant="ghost" disabled={!current && !dates.from} onClick={() => commit(null)}>{s.labels.clear}</Button>}
      <span className={styles.zone} role="status">{prompt || (timeRange && (s.timeZone || s.labels.localTime))}</span>
      {timeRange && <Button size="sm" disabled={!draft.value} onClick={() => draft.value && commit(draft.value)}>{s.labels.apply}</Button>}
    </div> : <span className="sr-only" role="status">{prompt}</span>}
  </>;
}

export function Picker(props: Props) {
  const {
    range, timed, value, defaultValue, onValueChange, open, onOpenChange, timeZone, hourCycle,
    precision = timed && range ? "second" : "minute", ambiguousTimePolicy, min, max, maxRangeDays,
    locale = "en-US", labels: overrides, triggerDateFormat, triggerShowIcon = true, initialCalendarDate, yearMonthNavigation,
    contentProps, calendarProps, presets, singleClickRangeSelection, clearable, popoverFooter,
    placeholder, className, disabled, ...trigger
  } = props;
  const [localValue, setLocalValue] = useState<Selection>(defaultValue ?? null);
  const [localOpen, setLocalOpen] = useState(false);
  const current = value === undefined ? localValue : value;
  const labels = useMemo(() => overrides ? { ...datePicker, ...overrides } : datePicker, [overrides]);
  const s: Settings = { labels, range, timed, timeZone, hourCycle, precision, ambiguousTimePolicy, min, max, maxRangeDays, locale, triggerDateFormat };
  const title = range ? labels.range : labels.date;
  const label = display(current, s);
  const labelId = useId();

  function changeOpen(next: boolean) {
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  }
  function commit(next: Selection) {
    if (value === undefined) setLocalValue(next);
    if (props.range) props.onValueChange?.(Array.isArray(next) ? next : null);
    else props.onValueChange?.(typeof next === "string" ? next : null);
    if (open ?? localOpen) changeOpen(false);
  }
  const date = <Popover.Root open={!disabled && (open ?? localOpen)} onOpenChange={changeOpen}>
    <Popover.Trigger asChild>
      <Button variant="outline" {...trigger} disabled={disabled} className={clsx(styles.trigger, className)}
        aria-describedby={clsx(trigger["aria-describedby"], (trigger["aria-label"] || trigger["aria-labelledby"]) && labelId) || undefined}>
        {triggerShowIcon && <CalendarDays aria-hidden />}
        <span id={labelId} className={clsx(styles.value, !label && styles.placeholder)}>{label || placeholder || title}</span>
        <ChevronDown className={styles.chevron} aria-hidden />
      </Button>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content aria-label={title} align="start" sideOffset={6} collisionPadding={10} {...contentProps}
        className={clsx(styles.panel, contentProps?.className)}
        onOpenAutoFocus={event => {
          contentProps?.onOpenAutoFocus?.(event);
          if (event.defaultPrevented) return;
          const focus = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('table button[tabindex="0"]');
          if (focus) {
            event.preventDefault();
            focus.focus({ preventScroll: true });
            focus.scrollIntoView({ block: "nearest", inline: "nearest" });
          }
        }}>
        <Editor key={String(current) + timeZone} current={current} settings={s} commit={commit}
          {...{clearable, initialCalendarDate, yearMonthNavigation, calendarProps, presets, singleClickRangeSelection, popoverFooter}} />
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
  if (!timed || range) return date;
  return <div className={styles.combined}>
    {date}
    <TimeColumns value={parts(current, s)[0]} s={s} disabled={disabled} commit={commit} />
  </div>;
}
