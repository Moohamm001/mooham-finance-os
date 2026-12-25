"use client";

import type { ReactNode } from "react";
import type { dataTable } from "./internal/labels";

/**
 * Column headers sort by default. searchPlaceholder adds a search field beside filters.
 * The first column names each record, and actions render at the end of the row.
 * On phones, secondary cells have labels. mobile: "detail" puts a field behind a disclosure.
 * The result count stays visible even when all rows fit on one page.
 */
export { DataTable } from "./internal/data-table";

type Value = string | number | boolean | null | undefined;

export type DataTableColumn<T> = {
  id: string;
  header: string;
  /** Raw value used for sorting, search and CSV. Supply numbers for quantities. */
  value: (row: T) => Value;
  cell?: (row: T) => ReactNode;
  numeric?: boolean;
  sortable?: boolean;
  searchable?: boolean;
  csv?: false | ((row: T) => Value);
  /** Give a long field the full width, or show a secondary field on expansion. */
  mobile?: "wide" | "detail";
};

export type DataTableState = {
  pageIndex: number; // Zero-based. Reset to 0 when changing server filters.
  sort: { id: string; desc: boolean } | null;
};

type View = DataTableState & { onChange: (next: DataTableState) => void };

export type DataTableProps<T> = {
  label: string;
  /** Optional built-in copy and sorting locale. Both default to English. */
  labels?: Partial<typeof dataTable>;
  locale?: string;
  /** Optional heading beside the download action. */
  heading?: ReactNode;
  className?: string;
  /** All filtered rows, or one server page in remote mode. Put the name first. */
  rows: T[];
  /** Positive integer, default 10. For remote data, request the same page size from the server. */
  pageSize?: number;
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  /** The ID from getRowId of the record open in a detail view. */
  currentRowId?: string | null;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: ReactNode;
  /** Change with external filters or role to reset page and selection, even for identical rows. */
  filterKey?: string;
  initialSort?: { id: string; desc: boolean };
  actions?: (row: T) => ReactNode;
  emptyMessage?: ReactNode;
  selection?: {
    canSelect?: (row: T) => boolean;
    actions: (ids: string[], clear: () => void) => ReactNode;
  };
} & (
  /** Supply the true unpaged count before built-in search to enable CSV or "select all matches". */
  | { remote?: undefined; view?: View; totalRows: number; csv?: string }
  | { remote?: undefined; view?: View; totalRows?: undefined; csv?: undefined }
  | {
      totalRows: number;
      view?: never;
      remote: View & {
        loading?: boolean;
        error?: ReactNode;
        /** Query the authorized server export with the same filters and sort, omitting the page. */
        onDownload?: () => void | Promise<void>;
      };
      csv?: never; selection?: never; searchPlaceholder?: never; initialSort?: never;
    }
);
