import { useId, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./data-table.css";

export type DataTableSortDirection = "ascending" | "descending";

export interface DataTableColumn<Row> {
  id: string;
  header: ReactNode;
  cell: (row: Row, rowIndex: number) => ReactNode;
  sortValue?: (row: Row) => string | number;
  /** Optional text extractor used when `searchable` filtering is enabled. */
  filterValue?: (row: Row) => string;
  rowHeader?: boolean;
  /** Align right and apply `tabular-nums` for currency (`₹`), counts, and IDs. */
  numeric?: boolean;
}

export interface DataTableProps<Row> {
  caption: ReactNode;
  columns: DataTableColumn<Row>[];
  data: Row[];
  getRowId?: (row: Row, rowIndex: number) => string | number;
  emptyMessage?: ReactNode;
  /** Show a compact recessed filter toolbar above the table. */
  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Optional extra controls placed inside the toolbar beside the filter input. */
  toolbar?: ReactNode;
  /** Loading state displaying a clean placeholder row and aria-busy indicator. */
  loading?: boolean;
  loadingMessage?: ReactNode;
  /** Optional click/Enter/Space handler making rows keyboard-focusable. */
  onRowClick?: (row: Row, rowIndex: number) => void;
  className?: string;
}

interface SortState {
  columnId: string;
  direction: DataTableSortDirection;
}

/** High-density architectural data table with sticky headers, tabular numerals, filtering, and locale-aware sorting. */
export function DataTable<Row>({
  caption,
  columns,
  data,
  getRowId,
  emptyMessage,
  searchable = false,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  toolbar,
  loading = false,
  loadingMessage,
  onRowClick,
  className = "",
}: DataTableProps<Row>) {
  const { locale, messages } = useHobiLocale();
  const captionId = useId();
  const filterId = useId();
  const resolvedEmptyMessage = emptyMessage ?? messages.dataTable.emptyMessage;
  const resolvedLoadingMessage = loadingMessage ?? messages.dataTable.loadingLabel;
  const resolvedPlaceholder = searchPlaceholder ?? messages.dataTable.filterPlaceholder;

  const [sort, setSort] = useState<SortState | null>(null);
  const [internalQuery, setInternalQuery] = useState("");
  const activeQuery = searchValue ?? internalQuery;

  const collator = useMemo(
    () => new Intl.Collator(locale, { numeric: true, sensitivity: "base" }),
    [locale],
  );

  const filteredRows = useMemo(() => {
    const trimmed = activeQuery.trim().toLocaleLowerCase(locale);
    const indexed = data.map((row, index) => ({ row, index }));
    if (!trimmed) return indexed;

    return indexed.filter(({ row, index }) =>
      columns.some((col) => {
        if (col.filterValue) {
          return col.filterValue(row).toLocaleLowerCase(locale).includes(trimmed);
        }
        if (col.sortValue) {
          return String(col.sortValue(row)).toLocaleLowerCase(locale).includes(trimmed);
        }
        const rendered = col.cell(row, index);
        if (typeof rendered === "string" || typeof rendered === "number") {
          return String(rendered).toLocaleLowerCase(locale).includes(trimmed);
        }
        return false;
      }),
    );
  }, [activeQuery, columns, data, locale]);

  const sortedRows = useMemo(() => {
    if (!sort) return filteredRows;
    const column = columns.find((candidate) => candidate.id === sort.columnId);
    if (!column?.sortValue) return filteredRows;

    return [...filteredRows].sort((a, b) => {
      const aValue = column.sortValue?.(a.row) ?? "";
      const bValue = column.sortValue?.(b.row) ?? "";
      const result =
        typeof aValue === "number" && typeof bValue === "number"
          ? aValue - bValue
          : collator.compare(String(aValue), String(bValue));
      return (sort.direction === "ascending" ? result : -result) || a.index - b.index;
    });
  }, [collator, columns, filteredRows, sort]);

  const toggleSort = (columnId: string) => {
    setSort((current) => {
      if (current?.columnId !== columnId) {
        return { columnId, direction: "ascending" };
      }
      if (current.direction === "ascending") {
        return { columnId, direction: "descending" };
      }
      return null;
    });
  };

  const handleSearchInput = (nextValue: string) => {
    if (searchValue === undefined) setInternalQuery(nextValue);
    onSearchChange?.(nextValue);
  };

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: Row, index: number) => {
    if (!onRowClick) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick(row, index);
    }
  };

  const colSpan = Math.max(columns.length, 1);
  const sortStatusText = sort
    ? `${String(columns.find((col) => col.id === sort.columnId)?.header ?? sort.columnId)}: ${sort.direction} (${sortedRows.length})`
    : "";

  return (
    <div className={`hobiui-data-table-shell ${className}`.trim()}>
      <span role="status" className="hobiui-data-table__visually-hidden">
        {sortStatusText}
      </span>
      {(searchable || toolbar) && (
        <div className="hobiui-data-table__toolbar">
          {searchable && (
            <div className="hobiui-data-table__search-wrap">
              <label htmlFor={filterId} className="hobiui-data-table__visually-hidden">
                {resolvedPlaceholder}
              </label>
              <input
                id={filterId}
                type="search"
                className="hobiui-data-table__search"
                placeholder={resolvedPlaceholder}
                value={activeQuery}
                onChange={(e) => handleSearchInput(e.currentTarget.value)}
              />
            </div>
          )}
          {toolbar && <div className="hobiui-data-table__toolbar-actions">{toolbar}</div>}
          <span className="hobiui-data-table__telemetry" aria-hidden="true">
            {sortedRows.length}/{data.length}
          </span>
        </div>
      )}

      <div
        className="hobiui-data-table-wrap"
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
      >
        <table className="hobiui-data-table" aria-busy={loading || undefined}>
          <caption id={captionId}>{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => {
                const direction = sort?.columnId === column.id ? sort.direction : undefined;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={direction}
                    className={column.numeric ? "hobiui-data-table__cell--numeric" : undefined}
                  >
                    {column.sortValue ? (
                      <button
                        className="hobiui-data-table__sort"
                        type="button"
                        aria-description="Sortable"
                        onClick={() => toggleSort(column.id)}
                      >
                        <span>{column.header}</span>
                        <span className="hobiui-data-table__sort-icon" aria-hidden="true">
                          {direction === "ascending" ? "↑" : direction === "descending" ? "↓" : "↕"}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="hobiui-data-table__empty" colSpan={colSpan}>
                  {resolvedLoadingMessage}
                </td>
              </tr>
            ) : sortedRows.length === 0 ? (
              <tr>
                <td className="hobiui-data-table__empty" colSpan={colSpan}>
                  {resolvedEmptyMessage}
                </td>
              </tr>
            ) : (
              sortedRows.map(({ row, index }) => (
                <tr
                  key={getRowId ? getRowId(row, index) : index}
                  className={onRowClick ? "hobiui-data-table__row--interactive" : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row, index) : undefined}
                  onKeyDown={onRowClick ? (e) => handleRowKeyDown(e, row, index) : undefined}
                >
                  {columns.map((column) => {
                    const content = column.cell(row, index);
                    const cellClass = column.numeric ? "hobiui-data-table__cell--numeric" : undefined;
                    return column.rowHeader ? (
                      <th scope="row" key={column.id} className={cellClass}>
                        {content}
                      </th>
                    ) : (
                      <td key={column.id} className={cellClass}>
                        {content}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
