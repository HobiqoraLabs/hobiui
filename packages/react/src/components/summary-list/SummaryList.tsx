import type { ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./summary-list.css";

export interface SummaryListRow {
  id?: string;
  label: ReactNode;
  value: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}

export interface SummaryListProps {
  rows: SummaryListRow[];
  className?: string;
}

/** Key-value summary rows for reviewing submitted details and triggering edits. */
export function SummaryList({ rows, className = "" }: SummaryListProps) {
  const { messages } = useHobiLocale();
  if (rows.length === 0) return null;

  return (
    <dl className={`hobiui-summary-list ${className}`.trim()}>
      {rows.map((row, index) => {
        const actionText = row.actionLabel ?? messages.summaryList.changeAction;
        return (
          <div key={row.id ?? index} className="hobiui-summary-list__row">
            <dt className="hobiui-summary-list__key">{row.label}</dt>
            <dd className="hobiui-summary-list__value">{row.value}</dd>
            {(row.onAction || row.actionHref) && (
              <dd className="hobiui-summary-list__action">
                {row.actionHref ? (
                  <a
                    href={row.actionHref}
                    className="hobiui-summary-list__action-btn"
                    onClick={row.onAction ? (event) => { event.preventDefault(); row.onAction?.(); } : undefined}
                  >
                    {actionText}
                  </a>
                ) : (
                  <button
                    type="button"
                    className="hobiui-summary-list__action-btn"
                    onClick={row.onAction}
                  >
                    {actionText}
                  </button>
                )}
              </dd>
            )}
          </div>
        );
      })}
    </dl>
  );
}
