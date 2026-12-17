import { useHobiLocale } from "../provider/HobiProvider";
import "./pagination.css";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  previousLabel?: string;
  nextLabel?: string;
  "aria-label"?: string;
  className?: string;
}

function getPaginationRange(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
): Array<number | "ellipsis"> {
  const totalNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + siblingCount * 2;
    const leftRange = Array.from({ length: leftCount }, (_, index) => index + 1);
    return [...leftRange, "ellipsis", totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + siblingCount * 2;
    const rightRange = Array.from(
      { length: rightCount },
      (_, index) => totalPages - rightCount + index + 1,
    );
    return [1, "ellipsis", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, index) => leftSibling + index,
  );
  return [1, "ellipsis", ...middleRange, "ellipsis", totalPages];
}

/** Accessible tactile page navigation with tabular-nums counters and smart ellipsis. */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
  previousLabel,
  nextLabel,
  "aria-label": ariaLabel,
  className = "",
}: PaginationProps) {
  const { messages } = useHobiLocale();
  if (totalPages <= 1) return null;

  const clampedPage = Math.min(Math.max(1, currentPage), totalPages);
  const items = getPaginationRange(clampedPage, totalPages, siblingCount);

  return (
    <nav
      className={`hobiui-pagination ${className}`.trim()}
      aria-label={ariaLabel ?? messages.pagination.ariaLabel}
    >
      <ul className="hobiui-pagination__list">
        <li>
          <button
            type="button"
            className="hobiui-pagination__button"
            disabled={clampedPage <= 1}
            onClick={() => onPageChange(clampedPage - 1)}
          >
            {previousLabel ?? messages.pagination.previous}
          </button>
        </li>

        {items.map((item, index) => (
          <li key={item === "ellipsis" ? `ellipsis-${index}` : item}>
            {item === "ellipsis" ? (
              <span className="hobiui-pagination__ellipsis" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                type="button"
                className="hobiui-pagination__button hobiui-pagination__button--page"
                aria-label={`${messages.pagination.pageLabel} ${item}`}
                aria-current={item === clampedPage ? "page" : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            )}
          </li>
        ))}

        <li>
          <button
            type="button"
            className="hobiui-pagination__button"
            disabled={clampedPage >= totalPages}
            onClick={() => onPageChange(clampedPage + 1)}
          >
            {nextLabel ?? messages.pagination.next}
          </button>
        </li>
      </ul>
    </nav>
  );
}
