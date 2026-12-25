import { Clock3 } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { DateTime } from "luxon";
import { Popover, RadioGroup } from "./primitives";
import { Button } from "../Button";
import { clockText, resolve, usesPeriod, type Settings } from "./date-values";
import styles from "./date-picker.module.css";

function Column({ label, options, value, onChange }: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const digits = useRef({ key: "", at: 0 });
  useLayoutEffect(() => {
    const parent = list.current;
    const item = parent?.querySelector<HTMLElement>('[data-state="checked"]');
    if (parent && item) parent.scrollTop = item.offsetTop - (parent.clientHeight - item.offsetHeight) / 2;
  }, [value]);

  return (
    <div>
      <div className={styles.columnName}>{label}</div>
      <RadioGroup.Root ref={list} className={styles.column} aria-label={label}
        value={String(value)} onValueChange={v => onChange(Number(v))}
        onKeyDown={event => {
          if (!/^\d$/.test(event.key) || event.metaKey || event.ctrlKey) return;
          const key = (Date.now() - digits.current.at < 850 ? digits.current.key : "") + event.key;
          digits.current = { key: key.slice(-1), at: key.length === 2 ? 0 : Date.now() };
          const index = options.findIndex(text => Number(text) === Number(key));
          if (index !== -1) list.current?.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus({ preventScroll: true });
        }}>
        {options.map((text, i) => (
          <RadioGroup.Item key={text} value={String(i)}
            onFocus={() => { if (i !== value) onChange(i); }}>
            {text}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}

const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const hours = minutes.slice(0, 24);
const halfDay = ["12", ...hours.slice(1, 12)];

function TimeDraft({ value, s, commit }: { value: DateTime; s: Settings; commit: (time: string) => void }) {
  const [hour, setHour] = useState(value.hour);
  const [minute, setMinute] = useState(value.minute);
  const [second, setSecond] = useState(value.second);
  const twelve = usesPeriod(s);
  const period = Math.floor(hour / 12);
  const time = hours[hour] + ":" + minutes[minute] + (s.precision === "second" ? ":" + minutes[second] : "");
  const result = resolve([value.toISODate() + "T" + time], s, value.toISO());
  return (
    <>
      <div className={styles.columns}>
        <Column label={s.labels.hour} options={twelve ? halfDay : hours} value={twelve ? hour % 12 : hour}
          onChange={h => setHour(twelve ? h + period * 12 : h)} />
        <Column label={s.labels.minute} options={minutes} value={minute} onChange={setMinute} />
        {s.precision === "second" && <Column label={s.labels.second} options={minutes} value={second} onChange={setSecond} />}
        {twelve && <Column label={s.labels.period} options={[s.labels.am, s.labels.pm]} value={period} onChange={p => setHour(hour % 12 + 12 * p)} />}
      </div>
      {result.error && <p role="alert" className={styles.error}>{result.error}</p>}
      <div className={styles.actions}>
        <span className={styles.zone}>{s.timeZone}</span>
        <Button size="sm" disabled={!result.value} onClick={() => {
          if (typeof result.value === "string") commit(result.value);
        }}>{s.labels.done}</Button>
      </div>
    </>
  );
}

export function TimeColumns({ value, s, disabled, commit }: {
  value?: DateTime; s: Settings; disabled?: boolean; commit: (time: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={!!value && !disabled && open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button disabled={disabled || !value} variant="outline" className={styles.timeTrigger}>
          <Clock3 aria-hidden />{value ? <><span className="sr-only">{s.labels.time} </span>{clockText(value, s)}</> : s.labels.time}
        </Button>
      </Popover.Trigger>
      {value && <Popover.Portal>
        <Popover.Content aria-label={s.labels.chooseTime} sideOffset={6} collisionPadding={10} className={styles.timePanel}
          onOpenAutoFocus={event => {
            const active = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('[aria-checked="true"]');
            if (active) { event.preventDefault(); active.focus({ preventScroll: true }); }
          }}>
          <TimeDraft value={value} s={s} commit={time => { commit(time); setOpen(false); }} />
        </Popover.Content>
      </Popover.Portal>}
    </Popover.Root>
  );
}
