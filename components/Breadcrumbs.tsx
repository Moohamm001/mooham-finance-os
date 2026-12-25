import { ChevronRight } from "lucide-react";

type BreadcrumbsProps = {
  parents: readonly { label: string; href: string }[];
  current: string;
  /** Accessible name for this navigation landmark. */
  label?: string;
};

export function Breadcrumbs({ parents, current, label }: BreadcrumbsProps) {
  const links = parents.filter(parent => parent.label.trim() && parent.href.trim());
  if (!links.length || !current.trim()) return null;

  const items = [...links, { label: current, href: null }];
  return (
    <nav aria-label={label?.trim() || "Breadcrumb"}>
      <ol role="list" className="flex flex-wrap items-center gap-1 text-sm text-secondary sm:gap-x-2">
        {items.map(({ label: name, href }, index) => (
          <li
            key={href ?? ""}
            aria-current={href === null ? "page" : undefined}
            className="flex min-h-6 min-w-0 max-w-full items-center gap-1 sm:gap-2"
          >
            {index > 0 && (
              <ChevronRight aria-hidden="true" className="size-3 shrink-0 sm:size-3.5 rtl:rotate-180" />
            )}
            {href === null ? (
              <span className="min-w-0 text-emphasis [overflow-wrap:anywhere]">{name}</span>
            ) : (
              <a
                href={href}
                className="inline-flex min-h-6 min-w-6 items-center rounded-sm [overflow-wrap:anywhere] hover:text-default hover:underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:ring-primary"
              >
                {name}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
