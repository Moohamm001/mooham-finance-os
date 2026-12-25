"use client";

import { clsx } from "clsx";
import { Progress as Radix } from "radix-ui";
import type { ComponentProps, CSSProperties } from "react";

type ProgressProps = ComponentProps<typeof Radix.Root> & { shape?: "bar" | "circle" };

function Root({ value, max = 100, shape = "bar", className, style, children, ...props }: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const current = value != null && Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : null;
  const fill = current === null ? "35%" : `${100 * current / limit}%`;
  return (
    <Radix.Root {...props} value={current} max={limit} data-shape={shape}
      className={clsx("rx-progress", className)} style={{ "--rx-fill": fill, ...style } as CSSProperties}>
      {children === undefined && !props.asChild ? <Indicator /> : children}
    </Radix.Root>
  );
}

function Indicator({ className, ...props }: ComponentProps<typeof Radix.Indicator>) {
  return <Radix.Indicator className={clsx("rx-progress-indicator", className)} {...props} />;
}

export const Progress = { ...Radix, Root, Progress: Root, Indicator, ProgressIndicator: Indicator };
