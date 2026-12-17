import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./tabs.css";

export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  "aria-label"?: string;
  className?: string;
}

/** Accessible architectural tabs with sliding indicator, roving arrow navigation, and scrollable overflow. */
export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  "aria-label": ariaLabel,
  className = "",
}: TabsProps) {
  const { messages } = useHobiLocale();
  const resolvedAriaLabel = ariaLabel ?? messages.tabs.ariaLabel;
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 40em)");
    const syncViewport = () => setIsCompactViewport(mq.matches);
    syncViewport();
    mq.addEventListener("change", syncViewport);
    window.addEventListener("resize", syncViewport);
    return () => {
      mq.removeEventListener("change", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, []);

  const effectiveOrientation =
    orientation === "vertical" && isCompactViewport ? "horizontal" : orientation;

  const enabledItems = items.filter((item) => !item.disabled);
  const firstEnabled = enabledItems[0]?.value ?? "";
  const [internalValue, setInternalValue] = useState(defaultValue ?? firstEnabled);
  const selectedValue = value ?? internalValue;
  const selectedItem =
    items.find((item) => item.value === selectedValue && !item.disabled) ?? enabledItems[0];

  const selectValue = (nextValue: string, index?: number) => {
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    if (index !== undefined) {
      tabRefs.current[index]?.scrollIntoView?.({
        block: "nearest",
        inline: "nearest",
      });
    }
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, item: TabItem) => {
    const currentIndex = enabledItems.findIndex((candidate) => candidate.value === item.value);
    const isRtl =
      typeof getComputedStyle === "function" &&
      getComputedStyle(event.currentTarget).direction === "rtl";
    const forwardKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const backwardKey = isRtl ? "ArrowRight" : "ArrowLeft";
    let nextIndex = currentIndex;

    if (effectiveOrientation === "horizontal" && event.key === forwardKey) {
      nextIndex = (currentIndex + 1) % enabledItems.length;
    } else if (effectiveOrientation === "horizontal" && event.key === backwardKey) {
      nextIndex = (currentIndex - 1 + enabledItems.length) % enabledItems.length;
    } else if (effectiveOrientation === "vertical" && event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % enabledItems.length;
    } else if (effectiveOrientation === "vertical" && event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + enabledItems.length) % enabledItems.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = enabledItems.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextItem = enabledItems[nextIndex];
    const nextItemIndex = items.findIndex((candidate) => candidate.value === nextItem.value);
    tabRefs.current[nextItemIndex]?.focus();
    selectValue(nextItem.value, nextItemIndex);
  };

  if (!selectedItem) return null;

  return (
    <div className={`hobiui-tabs hobiui-tabs--${orientation} ${className}`.trim()}>
      <div
        className="hobiui-tabs__list"
        role="tablist"
        aria-label={resolvedAriaLabel}
        aria-orientation={effectiveOrientation}
      >
        {items.map((item, index) => {
          const isSelected = item.value === selectedItem.value;
          const tabId = `${baseId}-tab-${index}`;
          const panelId = `${baseId}-panel-${index}`;

          return (
            <button
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              className="hobiui-tabs__tab"
              id={tabId}
              key={item.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectValue(item.value, index)}
              onKeyDown={(event) => onTabKeyDown(event, item)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, index) => (
        <div
          className="hobiui-tabs__panel"
          id={`${baseId}-panel-${index}`}
          key={item.value}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${index}`}
          tabIndex={item.value === selectedItem.value ? 0 : undefined}
          hidden={item.value !== selectedItem.value}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
