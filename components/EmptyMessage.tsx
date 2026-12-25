import type { ReactNode } from "react";

type EmptyMessageProps = {
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
};

export function EmptyMessage({ title, children, action }: EmptyMessageProps) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center py-8 text-center text-balance [overflow-wrap:anywhere]">
      <div className="max-w-[90%] text-base font-semibold text-emphasis">{title}</div>
      {children && <div className="mt-1.5 max-w-[90%] text-sm text-secondary">{children}</div>}
      {action && <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
