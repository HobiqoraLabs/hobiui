import type { ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./summary-list.css";

export interface SummaryListRow {
  id?: string;
  label: ReactNode;
  value: ReactNode;
  /** Apply tabular monospace formatting to the value (for IDs, currency, dates). */
  mono?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}

export interface SummaryListProps {
  rows: SummaryListRow[];
  variant?: "hairline" | "bordered";
  className?: string;
}

/** Editorial key-value summary list with hairline dividers and localized Change actions. */
export function SummaryList({
  rows,
  variant = "hairline",
  className = "",
}: SummaryListProps) {
  const { messages } = useHobiLocale();
  if (rows.length === 0) return null;

  const classes = [
    "hobiui-summary-list",
    variant === "bordered" ? "hobiui-summary-list--bordered" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <dl className={classes}>
      {rows.map((row, index) => {
        const actionText = row.actionLabel ?? messages.summaryList.changeAction;
        return (
          <div key={row.id ?? index} className="hobiui-summary-list__row">
            <dt className="hobiui-summary-list__key">{row.label}</dt>
            <dd
              className={`hobiui-summary-list__value ${
                row.mono ? "hobiui-summary-list__value--mono" : ""
              }`.trim()}
            >
              {row.value}
            </dd>
            {(row.onAction || row.actionHref) && (
              <dd className="hobiui-summary-list__action">
                {row.actionHref ? (
                  <a
                    href={row.actionHref}
                    className="hobiui-summary-list__action-btn"
                    onClick={
                      row.onAction
                        ? (event) => {
                            event.preventDefault();
                            row.onAction?.();
                          }
                        : undefined
                    }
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
