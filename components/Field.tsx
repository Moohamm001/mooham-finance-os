"use client";

import { useId, type ReactElement } from "react";
import { Label } from "./internal/primitives";

type FieldProps = {
  label: string;
  help?: string;
  error?: string | null;
  children: (props: {
    id: string;
    "aria-labelledby": string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactElement;
};

export function Field({ label, help, error, children }: FieldProps) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="grid min-w-0 gap-2 forced-colors:*:has-focus-visible:outline-2 forced-colors:*:has-focus-visible:outline-offset-2">
      <Label.Root className="text-sm font-medium" id={`${id}-label`} htmlFor={id}>{label}</Label.Root>
      {children({
        id,
        "aria-labelledby": `${id}-label`,
        "aria-invalid": !!error,
        "aria-describedby": [helpId, errorId].filter(Boolean).join(" ") || undefined,
      })}
      {help && <p id={helpId} className="text-sm text-secondary">{help}</p>}
      {error && <p id={errorId} role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
