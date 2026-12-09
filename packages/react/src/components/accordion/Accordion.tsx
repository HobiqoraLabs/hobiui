import { useId, type ReactNode } from "react";
import "./accordion.css";

export interface AccordionItem {
  id?: string;
  title: ReactNode;
  content: ReactNode;
  defaultOpen?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Allow only one item open at a time using native `<details name>`. */
  exclusive?: boolean;
  "aria-label"?: string;
  className?: string;
}

/** De-carded hairline disclosure accordion built on native `<details>` and `<summary>`. */
export function Accordion({
  items,
  exclusive = false,
  "aria-label": ariaLabel,
  className = "",
}: AccordionProps) {
  const groupName = useId();
  if (items.length === 0) return null;

  return (
    <div className={`hobiui-accordion ${className}`.trim()} aria-label={ariaLabel}>
      {items.map((item, index) => (
        <details
          key={item.id ?? index}
          className="hobiui-accordion__item"
          name={exclusive ? groupName : undefined}
          open={item.defaultOpen}
        >
          <summary className="hobiui-accordion__summary">
            <svg
              viewBox="0 0 24 24"
              width={16}
              height={16}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="square"
              strokeLinejoin="miter"
              className="hobiui-accordion__chevron"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
            <span>{item.title}</span>
          </summary>
          <div className="hobiui-accordion__panel">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
