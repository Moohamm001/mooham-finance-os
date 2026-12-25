import type { ComponentProps } from "react";
import { clsx } from "clsx";

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={clsx("rx-skeleton", className)}
      {...props}
    />
  );
}
