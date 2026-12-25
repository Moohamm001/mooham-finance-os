import type { ComponentProps } from "react";
import { clsx } from "clsx";

type BadgeProps = ComponentProps<"span"> & {
  variant?: "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info";
};

export function Badge({ variant = "default", className, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={clsx(
        "rx-badge",
        {
          "bg-info-soft text-info-soft": variant === "info",
          "bg-success-soft text-success-soft": variant === "success",
          "bg-warning-soft text-warning-soft": variant === "warning",
          "bg-danger-soft text-danger-soft": variant === "destructive",
        },
        className,
      )}
      {...props}
    />
  );
}
