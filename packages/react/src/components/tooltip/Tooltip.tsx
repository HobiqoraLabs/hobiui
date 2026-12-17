import {
  cloneElement,
  useId,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import "./tooltip.css";

export interface TooltipProps {
  content: ReactNode;
  /** Optional monospace keyboard shortcut chip shown beside tooltip text. */
  shortcut?: string;
  /** Preferred tooltip block placement relative to the trigger. */
  placement?: "top" | "bottom";
  children: ReactElement<{ "aria-describedby"?: string }>;
  className?: string;
}

/** Low-latency architectural tooltip with optional `<kbd>` shortcut chip and Escape dismissal. */
export function Tooltip({ content, shortcut, placement = "top", children, className = "" }: TooltipProps) {
  const tooltipId = useId();
  const [dismissed, setDismissed] = useState(false);
  const existingDescription = children.props["aria-describedby"];
  const describedBy = [existingDescription, tooltipId].filter(Boolean).join(" ");
  const trigger = cloneElement(children, { "aria-describedby": describedBy });

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === "Escape") {
      setDismissed(true);
    }
  };

  return (
    <span
      className={`hobiui-tooltip ${className}`.trim()}
      data-placement={placement}
      data-dismissed={dismissed ? "true" : undefined}
      onKeyDown={handleKeyDown}
      onBlur={() => setDismissed(false)}
      onMouseLeave={() => setDismissed(false)}
    >
      {trigger}
      <span className="hobiui-tooltip__content" id={tooltipId} role="tooltip">
        <span>{content}</span>
        {shortcut && (
          <kbd className="hobiui-tooltip__kbd" aria-hidden="true">
            {shortcut}
          </kbd>
        )}
      </span>
    </span>
  );
}
