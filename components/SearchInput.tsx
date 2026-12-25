"use client";

import { clsx } from "clsx";
import { Search, X } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "./Button";

type SearchInputProps = Omit<ComponentProps<"input">, "type"> & {
  clearable?: boolean;
  containerClassName?: string;
  clearLabel?: string;
};

export function SearchInput({
  clearable = true, containerClassName, clearLabel = "Clear search", className,
  disabled, readOnly, placeholder, ...props
}: SearchInputProps) {
  return (
    <span className={clsx("rx-search", containerClassName)}>
      <Search aria-hidden size={16} />
      <input {...props} type="search" data-slot="input" className={clsx("rx-input", className)}
        placeholder={placeholder || " "} disabled={disabled} readOnly={readOnly} />
      {clearable && !disabled && !readOnly && (
        <Button size="icon-sm" variant="ghost" aria-label={clearLabel} onClick={event => {
          const input = event.currentTarget.parentElement!.querySelector("input")!;
          // Use the native edit path so controlled and uncontrolled fields emit the same input event.
          input.setRangeText("", 0, input.value.length);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus();
        }}>
          <X aria-hidden />
        </Button>
      )}
    </span>
  );
}
