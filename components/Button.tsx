"use client";

import type { ComponentProps } from "react";
import { clsx } from "clsx";
import { Slot } from "radix-ui";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm";
  asChild?: boolean;
};

export function Button({
  asChild = false,
  variant = "default",
  size = "default",
  className,
  type,
  ...props
}: ButtonProps) {
  const Element = asChild ? Slot.Root : "button";
  return (
    <Element
      type={asChild ? type : (type ?? "button")}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={clsx("rx-button", className)}
      {...props}
    />
  );
}
