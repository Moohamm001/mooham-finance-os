import type { ComponentProps } from "react";
import { clsx } from "clsx";

type AlertProps = ComponentProps<"div"> & {
  variant?: "default" | "destructive" | "info" | "success" | "warning";
};

export function Alert({ variant = "default", className, ...props }: AlertProps) {
  return (
    <div
      role="alert"
      data-slot="alert"
      data-variant={variant}
      className={clsx(
        "rx-alert",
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

export function AlertTitle(props: ComponentProps<"div">) {
  return <div data-slot="alert-title" {...props} />;
}

export function AlertDescription(props: ComponentProps<"div">) {
  return <div data-slot="alert-description" {...props} />;
}
