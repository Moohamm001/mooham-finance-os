"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";
import { Button } from "./Button";
import { copyButton } from "./internal/labels";

type CopyButtonProps = Omit<ComponentProps<typeof Button>, "asChild" | "children" | "value" | "type"> & {
  value: string;
  labels?: Partial<typeof copyButton>;
  label: string;
  /** Show “Copy” with true, or pass the full visible action label. */
  text?: boolean | string;
};

export function CopyButton({ value, label, labels: overrides, text = false, onClick, ...props }: CopyButtonProps) {
  const labels = overrides ? { ...copyButton, ...overrides } : copyButton;
  const caption = typeof text === "string" ? text.trim() : text ? labels.copy : "";
  const name = typeof text === "string" && caption ? caption : labels.copyItem(label);
  const [status, setStatus] = useState<"copied" | "unavailable" | null>(null);
  const result = status ? labels[status] : "";
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <>
      <Button variant={caption ? "outline" : "ghost"} size={caption ? "sm" : "icon-sm"}
        aria-label={name} title={result || name} {...props}
        onClick={async event => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          try {
            await navigator.clipboard.writeText(value);
            setStatus("copied");
          } catch {
            setStatus("unavailable");
          }
        }}>
        {status === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        {caption && (result || caption)}
      </Button>
      <span role="status" className={status === "unavailable" && !caption ? "text-danger text-sm" : "sr-only"}>
        {result}
      </span>
    </>
  );
}
