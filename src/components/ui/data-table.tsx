"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";
import { Skeleton } from "./skeleton";

export interface DataTableColumn<T> {
  id: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  pageSize?: number;
  initialSort?: { id: string; direction: "asc" | "desc" };
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  toolbar?: React.ReactNode;
  loading?: boolean;
  rowClassName?: (row: T) => string;
  className?: string;
  compact?: boolean;
}

const ALIGN = {
  left: "fin-text-left",
  center: "fin-text-center",
  right: "fin-text-right",
};

function pageList(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages: (number | "ellipsis")[] = [1];
  if (current > 3) pages.push("ellipsis");
  for (let page = Math.max(2, current - 1); page <= Math.min(total - 1, current + 1); page += 1) {
    pages.push(page);
  }
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function DataTable<T>({
  data,
  columns,
  getRowId,
  pageSize = 8,
  initialSort,
  emptyTitle = "Nothing here yet",
  emptyDescription = "Try adjusting your filters or add a new record.",
  emptyAction,
  onRowClick,
  selectable,
  selectedIds = [],
  onSelectionChange,
  toolbar,
  loading,
  rowClassName,
  className,
  compact,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ id: string; direction: "asc" | "desc" } | null>(
    initialSort ?? null,
  );
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    if (!sort) return data;
    const column = columns.find((item) => item.id === sort.id);
    if (!column?.sortValue) return data;
    const factor = sort.direction === "asc" ? 1 : -1;
    return [...data].sort((a, b) => {
      const left = column.sortValue!(a);
      const right = column.sortValue!(b);
      if (typeof left === "number" && typeof right === "number") return (left - right) * factor;
      return String(left).localeCompare(String(right)) * factor;
    });
  }, [data, columns, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = new Set(selectedIds);
  const allOnPageSelected = pageRows.length > 0 && pageRows.every((row) => selected.has(getRowId(row)));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    const ids = pageRows.map(getRowId);
    if (allOnPageSelected) {
      onSelectionChange(selectedIds.filter((id) => !ids.includes(id)));
    } else {
      onSelectionChange([...new Set([...selectedIds, ...ids])]);
    }
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    onSelectionChange(
      selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
    );
  };

  const handleSort = (column: DataTableColumn<T>) => {
    if (!column.sortValue) return;
    setSort((current) =>
      current?.id === column.id
        ? { id: column.id, direction: current.direction === "asc" ? "desc" : "asc" }
        : { id: column.id, direction: "asc" },
    );
  };

  const colSpan = columns.length + (selectable ? 1 : 0);

  return (
    <div className={cn("fin-overflow-hidden fin-rounded-24px fin-border fin-border-ink-0-07 fin-bg-surface", className)}>
      {toolbar ? <div className="fin-border-b fin-border-ink-0-06 fin-p-3 fin-sm-p-4">{toolbar}</div> : null}
      <div className="fin-overflow-x-auto">
        <table className="fin-w-full fin-min-w-620px fin-border-collapse fin-text-left fin-text-sm">
          <thead>
            <tr className="fin-border-b fin-border-ink-0-06 fin-bg-surface-2-70">
              {selectable ? (
                <th className="fin-w-10 fin-px-4 fin-py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all rows on this page"
                    checked={allOnPageSelected}
                    onChange={toggleAll}
                    className="fin-h-3-5 fin-w-3-5 fin-cursor-pointer fin-rounded fin-border-ink-20 fin-accent-accent-strong"
                  />
                </th>
              ) : null}
              {columns.map((column) => (
                <th
                  key={column.id}
                  aria-sort={
                    sort?.id === column.id
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className={cn(
                    "fin-px-4 fin-py-3 fin-text-10px fin-font-bold fin-uppercase fin-tracking-0-12em fin-text-muted",
                    ALIGN[column.align ?? "left"],
                    column.headerClassName,
                  )}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => handleSort(column)}
                      className={cn(
                        "fin-inline-flex fin-items-center fin-gap-1 fin-transition fin-hover-text-ink",
                        column.align === "right" && "fin-flex-row-reverse",
                      )}
                    >
                      {column.header}
                      {sort?.id === column.id ? (
                        sort.direction === "asc" ? (
                          <ArrowUp className="fin-h-3 fin-w-3" />
                        ) : (
                          <ArrowDown className="fin-h-3 fin-w-3" />
                        )
                      ) : (
                        <ArrowUpDown className="fin-h-3 fin-w-3 fin-opacity-40" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="fin-border-b fin-border-ink-0-05 fin-last-border-0">
                    {selectable ? (
                      <td className="fin-px-4 fin-py-4">
                        <Skeleton className="fin-h-3-5 fin-w-3-5 fin-rounded" />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td key={column.id} className="fin-px-4 fin-py-4">
                        <Skeleton className="fin-h-3-5 fin-w-full fin-max-w-28" />
                      </td>
                    ))}
                  </tr>
                ))
              : pageRows.map((row) => {
                  const id = getRowId(row);
                  return (
                    <tr
                      key={id}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={cn(
                        "fin-border-b fin-border-ink-0-05 fin-transition-colors fin-last-border-0",
                        onRowClick && "fin-cursor-pointer fin-hover-bg-ink-0-025",
                        selected.has(id) && "fin-bg-accent-0-07",
                        rowClassName?.(row),
                      )}
                    >
                      {selectable ? (
                        <td className="fin-px-4 fin-py-3-5" onClick={(event) => event.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label="Select row"
                            checked={selected.has(id)}
                            onChange={() => toggleRow(id)}
                            className="fin-h-3-5 fin-w-3-5 fin-cursor-pointer fin-rounded fin-border-ink-20 fin-accent-accent-strong"
                          />
                        </td>
                      ) : null}
                      {columns.map((column) => (
                        <td
                          key={column.id}
                          className={cn(
                            compact ? "fin-px-4 fin-py-2-5" : "fin-px-4 fin-py-3-5",
                            "fin-align-middle",
                            ALIGN[column.align ?? "left"],
                            column.className,
                          )}
                        >
                          {column.cell(row)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
            {!loading && pageRows.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="fin-p-4">
                  <EmptyState
                    icon={Inbox}
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                    compact
                  />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="fin-flex fin-flex-col fin-gap-3 fin-border-t fin-border-ink-0-06 fin-px-4 fin-py-3 fin-sm-flex-row fin-sm-items-center fin-sm-justify-between">
        <p className="fin-text-11px fin-font-medium fin-text-muted">
          {sorted.length === 0
            ? "No results"
            : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, sorted.length)} of ${sorted.length}`}
        </p>
        <div className="fin-flex fin-items-center fin-gap-1">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink fin-disabled-opacity-30"
          >
            <ChevronLeft className="fin-h-3-5 fin-w-3-5" />
          </button>
          {pageList(currentPage, pageCount).map((item, index) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="fin-px-1 fin-text-10px fin-text-muted">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={cn(
                  "fin-h-7 fin-min-w-7 fin-rounded-full fin-px-2 fin-text-11px fin-font-bold fin-transition",
                  item === currentPage
                    ? "fin-bg-ink fin-text-bg"
                    : "fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink",
                )}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
            disabled={currentPage === pageCount}
            aria-label="Next page"
            className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink fin-disabled-opacity-30"
          >
            <ChevronRight className="fin-h-3-5 fin-w-3-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
