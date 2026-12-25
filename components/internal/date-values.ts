import { DateTime } from "luxon";
import type { datePicker } from "./labels";
import type { DateRangePickerProps, DateRangeValue, TimeOptions } from "../DatePicker";

export type Selection = string | DateRangeValue | null;
export type Settings = TimeOptions & Pick<DateRangePickerProps, "min" | "max" | "maxRangeDays" | "triggerDateFormat"> & {
  range: boolean;
  timed: boolean;
  locale: string;
  labels: typeof datePicker;
};

const pad = (n: number) => String(n).padStart(2, "0");
// DayPicker uses local Date objects. Only pass the calendar day across that boundary.
export const dayKey = (d: Date) => [String(d.getFullYear()).padStart(4, "0"), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export function dayOf(iso?: string) {
  if (!iso) return;
  const day = new Date(iso.slice(0, 10) + "T12:00:00");
  return dayKey(day) === iso.slice(0, 10) ? day : undefined;
}

export function inZone(iso: string, s: Settings) {
  return DateTime.fromISO(iso, { zone: s.timeZone, locale: s.locale });
}

export function parts(value: Selection, s: Settings) {
  return (Array.isArray(value) ? value : [value]).map(v => v ? inZone(v, s) : undefined);
}

export function usesPeriod(s: Settings) {
  if (s.hourCycle) return s.hourCycle === "h12";
  return new Intl.DateTimeFormat(s.locale, { hour: "numeric" }).resolvedOptions().hour12;
}

export function clockText(date: DateTime, s: Settings) {
  const twelve = usesPeriod(s);
  return date.toFormat((twelve ? "h:mm" : "HH:mm") + (s.precision === "second" ? ":ss" : "") + (twelve ? " a" : ""));
}

export function inputTime(date: DateTime | undefined, s: Settings, fallback = "") {
  const seconds = s.precision === "second";
  return date?.setLocale("en-US").toFormat(seconds ? "HH:mm:ss" : "HH:mm") ?? fallback.slice(0, seconds ? 8 : 5);
}

export function localValue(date: DateTime, s: Settings) {
  return date.toISODate() + (s.timed ? "T" + inputTime(date, s) : "");
}

export function display(value: Selection, s: Settings) {
  const [a, b] = parts(value, s);
  if (!a?.isValid) return "";
  const fmt = s.triggerDateFormat;
  const format = (d: DateTime) => fmt ? d.toFormat(fmt) : d.toLocaleString(DateTime.DATE_MED);
  const first = format(a);
  if (!b?.isValid) return first;
  const last = format(b);
  if (s.timed) {
    const offsets = !!s.timeZone && (a.offset !== b.offset || [a, b].some(d => d.getPossibleOffsets().length > 1));
    const clock = (date: DateTime) => clockText(date, s) + (offsets ? " " + date.toFormat("ZZ") : "");
    return first + ", " + clock(a) + " – " + (!a.hasSame(b, "day") ? last + ", " : "") + clock(b);
  }
  if (a.hasSame(b, "day")) return first;
  if (fmt || a.year !== b.year) return first + " – " + last;
  return a.toLocaleString({ month: "short", day: "numeric" }) + " – " + last;
}

// Keep local clock times unambiguous across daylight-saving gaps and repeated hours.
export function resolve(raw: string[], s: Settings, original: Selection, clampClock = false) {
  const invalid = (error: string) => ({ error, value: null });
  const minimum = s.min && inZone(s.min, s);
  const maximum = s.max && inZone(s.max, s);
  const dates: DateTime[] = [];
  for (const [i, iso] of raw.entries()) {
    let dt = inZone(iso, s);
    if (!dt.isValid) return invalid(s.labels.invalid);
    if (s.timed) {
      if (!iso.startsWith(localValue(dt, s))) {
        return invalid(s.labels.missingTime);
      }
      const choices = dt.getPossibleOffsets().sort((a, b) => a.toMillis() - b.toMillis());
      if (choices.length > 1) {
        const previous = parts(original, s)[i];
        const existing = choices.find(c => c.toMillis() === previous?.toMillis());
        if (!existing && (!s.ambiguousTimePolicy || s.ambiguousTimePolicy === "reject")) {
          return invalid(s.labels.repeatedTime);
        }
        dt = existing ?? choices[s.ambiguousTimePolicy === "later" ? 1 : 0];
      }
    }
    // A first date selection must leave the user an editable time on a boundary day.
    if (minimum && dt < (s.timed ? minimum : minimum.startOf("day"))) {
      if (!clampClock || !dt.hasSame(minimum, "day")) return invalid(s.labels.tooEarly);
      dt = minimum;
    }
    if (maximum && dt > (s.timed && s.max?.includes("T") ? maximum : maximum.endOf("day"))) {
      if (!clampClock || !dt.hasSame(maximum, "day")) return invalid(s.labels.tooLate);
      dt = maximum;
    }
    dates.push(dt);
  }
  const [a, b] = dates;
  if (!a || (s.range && !b)) return invalid(s.labels.incomplete);
  if (b && (b < a || (s.timed && +a === +b))) return invalid(s.labels.reversed);
  if (b && s.maxRangeDays && b.startOf("day").diff(a.startOf("day"), "days").days >= s.maxRangeDays) {
    return invalid(s.labels.tooLong(s.maxRangeDays));
  }
  const encode = (d: DateTime) => localValue(d, s) + (s.timed && s.timeZone ? d.setLocale("en-US").toFormat("ZZ") : "");
  const value: Selection = s.range ? [encode(a), encode(b)] : encode(a);
  return { value, error: "" };
}
