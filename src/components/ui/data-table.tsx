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
  left: "data-table-cell-left",
  center: "data-table-cell-center",
  right: "data-table-cell-right",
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
    <div className={cn("data-table", className)}>
      {toolbar ? <div className="data-table-toolbar">{toolbar}</div> : null}
      <div className="data-table-scroll">
        <table className="data-table-grid">
          <thead>
            <tr className="data-table-head-row">
              {selectable ? (
                <th className="data-table-check-cell">
                  <input
                    type="checkbox"
                    aria-label="Select all rows on this page"
                    checked={allOnPageSelected}
                    onChange={toggleAll}
                    className="data-table-checkbox"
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
                    "data-table-th",
                    ALIGN[column.align ?? "left"],
                    column.headerClassName,
                  )}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => handleSort(column)}
                      className={cn(
                        "data-table-sort",
                        column.align === "right" && "data-table-sort-right",
                      )}
                    >
                      {column.header}
                      {sort?.id === column.id ? (
                        sort.direction === "asc" ? (
                          <ArrowUp className="data-table-sort-icon" />
                        ) : (
                          <ArrowDown className="data-table-sort-icon" />
                        )
                      ) : (
                        <ArrowUpDown className="data-table-sort-icon data-table-sort-icon-idle" />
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
                  <tr key={index} className="data-table-skeleton-row">
                    {selectable ? (
                      <td className="data-table-skeleton-cell">
                        <Skeleton className="data-table-skeleton-check" />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td key={column.id} className="data-table-skeleton-cell">
                        <Skeleton className="data-table-skeleton-line" />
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
                        "data-table-row",
                        onRowClick && "data-table-row-clickable",
                        selected.has(id) && "is-selected",
                        rowClassName?.(row),
                      )}
                    >
                      {selectable ? (
                        <td className="data-table-td" onClick={(event) => event.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label="Select row"
                            checked={selected.has(id)}
                            onChange={() => toggleRow(id)}
                            className="data-table-checkbox"
                          />
                        </td>
                      ) : null}
                      {columns.map((column) => (
                        <td
                          key={column.id}
                          className={cn(
                            compact ? "data-table-td data-table-td-compact" : "data-table-td",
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
                <td colSpan={colSpan} className="data-table-empty-cell">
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
      <div className="data-table-footer">
        <p className="data-table-summary">
          {sorted.length === 0
            ? "No results"
            : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, sorted.length)} of ${sorted.length}`}
        </p>
        <div className="data-table-pagination">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className="data-table-page-button"
          >
            <ChevronLeft className="data-table-page-icon" />
          </button>
          {pageList(currentPage, pageCount).map((item, index) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="data-table-ellipsis">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className="data-table-page-number"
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
            className="data-table-page-button"
          >
            <ChevronRight className="data-table-page-icon" />
          </button>
        </div>
      </div>
    </div>
  );
}
