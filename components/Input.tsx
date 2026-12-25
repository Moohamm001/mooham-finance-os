import type { ComponentProps } from "react";
import { clsx } from "clsx";
import { SearchInput } from "./SearchInput";

export function Input({ className, ...props }: ComponentProps<"input">) {
  if (props.type === "search") return <SearchInput className={className} {...props} />;
  return <input data-slot="input" className={clsx("rx-input", className)} {...props} />;
}
