import { useId, type ReactNode } from "react";
import clsx from "clsx";

type PanelProps = {
  title: string;
  actions?: ReactNode;
  bordered?: boolean;
  level?: 2 | 3;
  className?: string;
  children: ReactNode;
};

export function Panel({ title, actions, bordered, level = 2, className, children }: PanelProps) {
  const id = useId();
  const Heading = level === 3 ? "h3" : "h2";
  return (
    <section
      aria-labelledby={id}
      className={clsx("min-w-0", bordered && "rounded-3xl bg-panel shadow-glass p-4 sm:p-6", className)}
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Heading id={id} className={clsx("min-w-0 text-emphasis [overflow-wrap:anywhere]", level === 3 ? "heading-sm" : "heading-md")}>{title}</Heading>
        {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </section>
  );
}
