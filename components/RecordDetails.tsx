import type { ReactNode } from "react";

type RecordDetailsProps = {
  layout?: "rows" | "columns";
  items: readonly { label: string; value: ReactNode; action?: ReactNode }[];
};

export function RecordDetails({ items, layout = "rows" }: RecordDetailsProps) {
  const columns = layout === "columns";
  return (
    <dl
      className={columns
        ? "grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3 text-sm"
        : "@container grid min-w-0 gap-3 text-sm"}
    >
      {items.map(({ label, value, action }) => (
        <div
          key={label}
          className={columns
            ? "grid min-w-0 content-start gap-1"
            : "grid min-w-0 items-baseline gap-x-4 gap-y-1 @xs:grid-cols-[min(32%,10rem)_minmax(0,1fr)]"}
        >
          <dt className="text-secondary [overflow-wrap:anywhere]">{label}</dt>
          <dd className="flex min-w-0 items-center gap-1 text-emphasis">
            <div className="min-w-0 [overflow-wrap:anywhere]">{value}</div>
            {action && <div className="shrink-0">{action}</div>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
