"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import {
  getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel,
  useReactTable, type ColumnDef, type SortingState,
} from "@tanstack/react-table";
import {
  ArrowDown, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown,
  Download, LoaderCircle, Minus,
} from "lucide-react";
import { Checkbox, Select } from "radix-ui";
import { Button } from "../Button";
import { SearchInput } from "../SearchInput";
import { Skeleton } from "../Skeleton";
import { EmptyMessage } from "../EmptyMessage";
import s from "./data-table.module.css";
import { useFocusRecovery } from "./use-focus-recovery";

import { dataTable } from "./labels";
import type { DataTableColumn, DataTableProps } from "../DataTable";

type Value = ReturnType<DataTableColumn<unknown>["value"]>;

function csvField(value: Value) {
  let text = String(value ?? "");
  if (typeof value === "string" && /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(text)) text = "'" + text;
  return `"${text.replaceAll('"', '""')}"`;
}

function download<T>(filename: string, columns: DataTableColumn<T>[], rows: T[]) {
  const fields = columns.filter(c => c.csv !== false);
  const lines = [fields.map(c => csvField(c.header)).join(",")];
  for (const row of rows) lines.push(fields.map(c => csvField((c.csv || c.value)(row))).join(","));
  const blob = new Blob(["\uFEFF", lines.join("\r\n"), "\r\n"], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

type SelectionCheckboxProps = {
  label: string;
  page?: boolean;
  checked: boolean | "indeterminate";
  disabled: boolean;
  onCheckedChange: (next: boolean) => void;
};

function SelectionCheckbox({ label, page, checked, disabled, onCheckedChange }: SelectionCheckboxProps) {
  const id = useId();
  const Mark = checked === "indeterminate" ? Minus : Check;
  return (
    <div className={s.check}>
      <Checkbox.Root id={id} disabled={disabled} checked={checked}
        onCheckedChange={next => onCheckedChange(next === true)}>
        <Checkbox.Indicator><Mark aria-hidden size={14} strokeWidth={3} /></Checkbox.Indicator>
      </Checkbox.Root>
      <label htmlFor={id} className={page ? s.pageLabel : "sr-only"}>{label}</label>
    </div>
  );
}

type SortPickerProps = {
  labels: typeof dataTable;
  columns: readonly { id: string; header: string }[];
  value?: string;
  onChange: (id: string | null) => void;
};

function SortPicker({ labels, columns, value, onChange }: SortPickerProps) {
  const options = [
    { value: "none", label: value === undefined ? labels.sort : labels.originalOrder },
    ...columns.map(c => ({ value: `by:${c.id}`, label: c.header })),
  ];
  return (
    <Select.Root value={value === undefined ? "none" : `by:${value}`}
      onValueChange={next => onChange(next === "none" ? null : next.slice(3))}>
      <Select.Trigger className={s.sortTrigger} aria-label={labels.sort}>
        <Select.Value />
        <Select.Icon asChild><ChevronDown size={16} aria-hidden /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content aria-label={labels.sort} className={s.sortMenu} position="popper" sideOffset={4} collisionPadding={8}>
          <Select.Viewport>
            {options.map(option => (
              <Select.Item key={option.value} value={option.value} className={s.sortItem}>
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator><Check size={16} aria-hidden /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function DataTable<T>({
  label, heading, className, view, rows, columns, getRowId, currentRowId, searchPlaceholder, searchValue, onSearchChange, filters, filterKey,
  initialSort, totalRows, pageSize: requestedSize, csv, actions, selection, remote, emptyMessage,
  labels: overrides, locale = "en",
}: DataTableProps<T>) {
  "use no memo"; // TanStack v8 exposes methods with changing state on a stable instance.
  const labels = overrides ? { ...dataTable, ...overrides } : dataTable;
  const collator = useMemo(() => new Intl.Collator(locale, { numeric: true, sensitivity: "base" }), [locale]);
  const prefix = useId();
  const [text, setText] = useState("");
  const [localSort, setSorting] = useState<SortingState>(initialSort ? [initialSort] : []);
  const [localPage, setPageIndex] = useState(0);
  const [selected, setSelected] = useState(new Set<string>());
  const [expanded, setExpanded] = useState(new Set<string>());
  const [exportState, setExportState] = useState<"idle" | "pending" | "failed">("idle");
  const query = searchValue ?? text;
  const controlled = remote ?? view;
  const sorting = controlled ? (controlled.sort ? [controlled.sort] : []) : localSort;
  const pageIndex = controlled?.pageIndex ?? localPage;
  const pageSize = requestedSize && requestedSize > 0 && Number.isSafeInteger(requestedSize) ? requestedSize : 10;
  const order = sorting[0];
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const focusProps = useFocusRecovery(() => viewport.current ?? root.current);
  const search = useRef<HTMLInputElement>(null);
  const clearButton = useRef<HTMLButtonElement>(null);
  const defs = useMemo(() => columns.map<ColumnDef<T>>(c => ({
    id: c.id,
    accessorFn: row => c.value(row) ?? undefined,
    enableGlobalFilter: c.searchable !== false,
    enableSorting: c.sortable !== false,
    sortUndefined: "last",
    sortingFn(a, b) {
      const x = a.getValue<Value>(c.id), y = b.getValue<Value>(c.id);
      return typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));
    },
  })), [columns, collator]);
  // eslint-disable-next-line react-hooks/incompatible-library -- compiler memoization disabled above
  const table = useReactTable({
    data: rows, columns: defs, getRowId,
    manualSorting: !!remote, manualPagination: !!remote, manualFiltering: !!remote,
    rowCount: remote ? totalRows : undefined,
    getCoreRowModel: getCoreRowModel(), getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
    state: { sorting, globalFilter: query.trim(), pagination: { pageIndex, pageSize } },
    globalFilterFn: "includesString", getColumnCanGlobalFilter: () => true,
    enableMultiSort: false, enableSortingRemoval: false, sortDescFirst: false, autoResetPageIndex: false,
    onSortingChange(next) {
      if (controlled) {
        const sort = (typeof next === "function" ? next(sorting) : next)[0] ?? null;
        controlled.onChange({ sort, pageIndex: 0 });
        return;
      }
      setSorting(next);
      setPageIndex(0);
    },
  });
  const matched = table.getPrePaginationRowModel().rows;
  const page = table.getRowModel().rows;
  const count = remote ? totalRows! : matched.length;
  const complete = !remote && totalRows === rows.length;
  const partial = !remote && totalRows !== undefined && !complete;
  const loading = !!remote?.loading;
  const badPage = !!remote && !loading && (pageIndex < 0 ||
    page.length !== Math.min(pageSize, count - pageIndex * pageSize) || (pageIndex > 0 && !page.length));
  const problem = remote?.error || (badPage && labels.incompletePage);
  const unavailable = loading || !!problem;
  useLayoutEffect(() => {
    if (remote) return;
    const lastPage = Math.max(0, Math.ceil(count / pageSize) - 1);
    if (!Number.isSafeInteger(pageIndex) || pageIndex < 0 || pageIndex > lastPage) {
      if (view) view.onChange({ pageIndex: 0, sort: view.sort });
      else setPageIndex(0);
    }
  }, [view, remote, pageIndex, pageSize, count]);

  // Keep the measured phone row height through subsequent remote loads.
  const remoteReady = !!remote && !unavailable;
  useLayoutEffect(() => {
    const region = viewport.current;
    const body = region?.querySelector("tbody");
    if (!remoteReady || !region || !body || !page.length) return;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height / page.length;
      if (height) region.style.setProperty("--pending-row-height", `${height}px`);
    });
    observer.observe(body);
    return () => observer.disconnect();
  }, [remoteReady, page.length]);
  const filtered = table.getFilteredRowModel().rows;
  const eligible = useMemo(() => new Set(selection && !partial
    ? filtered.filter(r => selection.canSelect?.(r.original) !== false).map(r => r.id) : []
  ), [filtered, selection, partial]);
  // Ignore new array references from parent renders. A new result set resets before it paints.
  const scope = useMemo(() => JSON.stringify([
    filterKey, query, !!selection, filtered.map(r => r.id), [...eligible],
  ]), [filterKey, query, selection, filtered, eligible]);
  useLayoutEffect(() => {
    viewport.current?.scrollTo({ top: 0 });
  }, [scope, order?.id, order?.desc, pageIndex, pageSize]);
  const [previous, setPrevious] = useState(scope);
  if (previous !== scope) {
    setPrevious(scope);
    setSelected(new Set());
    setExpanded(new Set());
    setPageIndex(0);
    return null;
  }

  function changePage(index: number) {
    if (controlled) controlled.onChange({ pageIndex: index, sort: controlled.sort });
    else setPageIndex(index);
    const area = viewport.current;
    if (!area) return;
    const offscreen = area.getBoundingClientRect().top < 0;
    if (remote || offscreen || !index || index === table.getPageCount() - 1) area.focus({ preventScroll: true });
    if (offscreen) area.scrollIntoView({ block: "start" });
  }
  function setQuery(next: string) {
    setText(next);
    if (view && pageIndex > 0) view.onChange({ pageIndex: 0, sort: view.sort });
    onSearchChange?.(next);
  }
  function clearSearch() {
    setQuery("");
    search.current?.focus();
  }
  async function exportRows() {
    if (unavailable || !count || exportState === "pending") return;
    setExportState("pending");
    try {
      if (remote) await remote.onDownload?.();
      else if (csv && complete) download(csv, columns, matched.map(r => r.original));
      setExportState("idle");
    } catch {
      setExportState("failed");
    }
  }
  function toggle(ids: string[], checked: boolean) {
    const next = new Set(selected);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    setSelected(next);
  }
  const clear = () => setSelected(new Set<string>());
  const here = page.map(r => r.id).filter(id => eligible.has(id));
  const selectedHere = here.filter(id => selected.has(id)).length;
  const limited = eligible.size !== count;
  const selectionScope = complete && selected.size === eligible.size
    ? (limited ? labels.allEligible : labels.allMatches)
    : selectedHere === selected.size ? labels.thisPage : labels.otherPages(selected.size - selectedHere);
  const pageToggle = selection && <SelectionCheckbox page label={labels.selectPage}
    disabled={!here.length}
    checked={selectedHere > 0 && (selectedHere === here.length || "indeterminate")}
    onCheckedChange={checked => toggle(here, checked)} />;
  const sortable = columns.filter(c => c.sortable !== false);
  const sortedColumn = columns.find(c => c.id === order?.id);
  const details = columns.flatMap((c, i) => i && c.mobile === "detail" ? [i] : []);
  const Direction = order?.desc ? ArrowDown : ArrowUp;
  const exportable = remote ? remote.onDownload : csv;
  const pending = exportState === "pending";
  const downloadAction = exportable && <Button type="button" variant="outline" className={s.download}
    title={labels.downloadAll(count)}
    disabled={unavailable || (!remote && !complete) || !count || pending} aria-busy={pending} onClick={exportRows}>
    {pending ? <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" /> : <Download aria-hidden className="size-4" />}
    {labels.download}{selected.size > 0 && <span aria-hidden>({count})</span>}
  </Button>;

  return (
    <div ref={root} role="group" aria-label={label} tabIndex={-1} className={clsx(s.root, className)} {...focusProps}>
      {heading && <div className="flex flex-wrap items-center gap-2">{heading}{downloadAction}</div>}
      {(searchPlaceholder || filters || (!heading && exportable)) && <div className={s.tools}>
        {searchPlaceholder && (
          <SearchInput ref={search} containerClassName={s.search}
            placeholder={searchPlaceholder} aria-label={searchPlaceholder} clearLabel={labels.clearSearch}
            value={query} onChange={e => setQuery(e.target.value)} clearable={count > 0} />
        )}
        {filters}
        {!heading && downloadAction}
      </div>}
      {exportState === "failed" && <p role="alert" className="text-sm">{labels.downloadFailed}</p>}
      {partial && <p role="status" className="text-sm text-secondary">
        {labels.partial(rows.length, totalRows)}
      </p>}
      {selection && selected.size > 0 && <div className={s.bulk}>
        <span className="grow" role="status">{labels.selected(selected.size)} · {selectionScope}</span>
        <div className="flex flex-wrap items-center gap-2">
          {complete && selected.size < eligible.size && <Button type="button" variant="outline"
            onClick={() => { setSelected(new Set(eligible)); clearButton.current?.focus(); }}>
            {labels.selectAll(eligible.size, limited)}
          </Button>}
          <Button ref={clearButton} type="button" variant="ghost"
            onClick={() => { clear(); viewport.current?.focus({ preventScroll: true }); }}>{labels.clearSelection}</Button>
          {selection.actions([...selected], clear)}
        </div>
      </div>}
      {problem && !loading ? <div role="alert">
        {problem}
        {badPage && pageIndex !== 0 && !remote?.error && <Button type="button" variant="outline"
          onClick={() => changePage(0)}>{labels.firstPage}</Button>}
      </div> : count > 0 || loading ? (
        <>
          <div className={s.phone}>
            {pageToggle}
            {sortable.length > 0 && <div className={s.sortPicker}>
              <SortPicker labels={labels} columns={sortable} value={order?.id}
                onChange={id => table.setSorting(id === null ? [] : [{ id, desc: false }])} />
              {order && <Button type="button" variant="ghost" size="icon"
                title={order.desc ? labels.descending : labels.ascending}
                aria-label={order.desc ? labels.sortAscending : labels.sortDescending}
                onClick={() => table.setSorting([{ ...order, desc: !order.desc }])}><Direction aria-hidden className="size-4" /></Button>}
            </div>}
          </div>
          <div className={s.viewport} ref={viewport} tabIndex={0} role="region" aria-label={labels.records(label)}>
            <table className={s.table} aria-label={label} aria-busy={loading} role="table">
              <thead role="rowgroup" className="bg-surface">
                <tr role="row">
                  {selection && <th scope="col" role="columnheader" aria-label={labels.selection} className={s.pick}
                    title={labels.selectPage}>{pageToggle}</th>}
                  {columns.map((c, i) => {
                    const col = table.getColumn(c.id)!;
                    const dir = col.getIsSorted();
                    const Icon = dir ? Direction : ChevronsUpDown;
                    return <th scope="col" role="columnheader" key={c.id} id={`${prefix}-col-${i}`} aria-label={c.header}
                      data-number={c.numeric || undefined} aria-sort={dir ? (dir === "asc" ? "ascending" : "descending") : undefined}>
                      {col.getCanSort() ? <button type="button" className={s.sort}
                        aria-label={labels.sortBy(c.header)} onClick={() => col.toggleSorting()}>
                        {c.header}<Icon aria-hidden className="size-4" />
                      </button> : c.header}
                    </th>;
                  })}
                  {actions && <th scope="col" role="columnheader" aria-label={labels.actions} />}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {loading ? Array.from({ length: pageSize }, (_, i) =>
                  <tr aria-hidden key={i}><td colSpan={columns.length + Number(!!actions)}>
                    <Skeleton className="h-[1em] motion-reduce:animate-none" style={{ width: i % 2 ? "72%" : "92%" }} />
                  </td></tr>
                ) : page.map(({ id, original, index }) => <tr role="row" key={id}
                  aria-current={id === currentRowId || undefined}
                  data-expanded={expanded.has(id) || undefined} data-checked={selected.has(id) || undefined}>
                  {selection && <td role="cell" className={s.pick}>
                    <SelectionCheckbox label={labels.selectRow(id)}
                      checked={selected.has(id)} disabled={!eligible.has(id)} onCheckedChange={checked => toggle([id], checked)} />
                  </td>}
                  {columns.map((c, i) => {
                    const Cell = i ? "td" : "th";
                    const rowKey = `${prefix}-${index}`;
                    return <Cell scope={i ? undefined : "row"} role={i ? "cell" : "rowheader"} key={c.id} data-number={c.numeric || undefined}
                      id={`${rowKey}-${i}`} headers={`${prefix}-col-${i}` + (i ? ` ${rowKey}-0` : "")}
                      className={i ? s.field : s.name} data-mobile={i ? c.mobile : undefined}>
                      {!i && details.length > 0 && <Button type="button" className={s.details} size="icon-sm" variant="ghost"
                        title={labels.details} aria-label={labels.detailsFor(id)} aria-expanded={expanded.has(id)}
                        aria-controls={details.map(j => `${rowKey}-${j}`).join(" ")} onClick={() => {
                          const next = new Set(expanded);
                          if (!next.delete(id)) next.add(id);
                          setExpanded(next);
                        }}><ChevronRight aria-hidden className="size-4" /></Button>}
                      {i > 0 && <span className={s.label} aria-hidden>{c.header}</span>}
                      <div className={s.value}>{c.cell ? c.cell(original) : String(c.value(original) ?? "—")}</div>
                    </Cell>;
                  })}
                  {actions && <td role="cell" className={s.actions}>{actions(original)}</td>}
                </tr>)}
              </tbody>
            </table>
          </div>
        </>
      ) : <EmptyMessage title={emptyMessage === undefined ? labels.empty : emptyMessage} action={query && (
        <Button type="button" variant="outline" onClick={clearSearch}>{labels.clearSearch}</Button>
      )} />}
      <div className={s.footer}>
        <p role="status" className="text-sm text-secondary tabular-nums">
          <span>
            {loading ? labels.loading : problem ? "" : count ?
              labels.range(pageIndex * pageSize + 1, pageIndex * pageSize + page.length, count, partial)
              : labels.noResults}
          </span>
          {!unavailable && sortedColumn && <span className="sr-only">
            {" "}{labels.sortedBy(sortedColumn.header, order.desc)}
          </span>}
        </p>
        {count > pageSize && <div role="group" aria-label={labels.pages(label)} className="flex max-w-full flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={unavailable || !table.getCanPreviousPage()}
            onClick={() => changePage(pageIndex - 1)}><ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />{labels.previous}</Button>
          <Button type="button" variant="outline" disabled={unavailable || !table.getCanNextPage()}
            onClick={() => changePage(pageIndex + 1)}>{labels.next}<ChevronRight aria-hidden className="size-4 rtl:rotate-180" /></Button>
        </div>}
      </div>
    </div>
  );
}
