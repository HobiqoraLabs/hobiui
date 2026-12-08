import type { ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./steps.css";

export type StepStatus = "complete" | "current" | "upcoming";

export interface StepItem {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  status?: StepStatus;
}

export interface StepsProps {
  steps: StepItem[];
  /** Zero-based index of the current step when individual step statuses are omitted. */
  currentStep?: number;
  orientation?: "horizontal" | "vertical";
  onStepSelect?: (index: number) => void;
  "aria-label"?: string;
  className?: string;
}

/** Multi-step portal workflow indicator with accessible current-step semantics. */
export function Steps({
  steps,
  currentStep = 0,
  orientation = "horizontal",
  onStepSelect,
  "aria-label": ariaLabel,
  className = "",
}: StepsProps) {
  const { messages } = useHobiLocale();
  if (steps.length === 0) return null;

  return (
    <nav
      className={`hobiui-steps hobiui-steps--${orientation} ${className}`.trim()}
      aria-label={ariaLabel ?? messages.steps.ariaLabel}
    >
      <ol className="hobiui-steps__list">
        {steps.map((step, index) => {
          const status: StepStatus = step.status
            ?? (index < currentStep ? "complete" : index === currentStep ? "current" : "upcoming");
          const isCurrent = status === "current";
          const isInteractive = Boolean(onStepSelect) && status === "complete";

          return (
            <li
              key={step.id ?? index}
              className="hobiui-steps__item"
              data-status={status}
              aria-current={isCurrent ? "step" : undefined}
            >
              <span className="hobiui-steps__marker" aria-hidden="true">
                {status === "complete" ? "✓" : index + 1}
              </span>
              <div className="hobiui-steps__content">
                {isInteractive ? (
                  <button
                    type="button"
                    className="hobiui-steps__trigger"
                    onClick={() => onStepSelect?.(index)}
                  >
                    {step.title}
                  </button>
                ) : (
                  <span className="hobiui-steps__title">{step.title}</span>
                )}
                {step.description && <span className="hobiui-steps__description">{step.description}</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
