import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import { Tooltip } from "../tooltip/Tooltip";
import { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from "./Button";

export interface IconButtonProps extends Omit<ButtonProps, "children" | "shortcut"> {
  /** Required accessible name for the icon-only button. */
  label: string;
  /** Icon glyph rendered inside the optical 1:1 square keycap. */
  icon: ReactNode;
  /** Show visual tooltip on hover/focus (`true` uses `label` visually without duplicating ARIA; string sets supplementary tooltip text). */
  tooltip?: boolean | string;
}

/** Optical 1:1 square icon button with accessible naming and optional tooltip. */
export function IconButton({
  label,
  icon,
  tooltip = true,
  variant = "tactile",
  size = "md",
  className = "",
  ...props
}: IconButtonProps) {
  const buttonEl = (
    <Button
      {...props}
      variant={variant}
      size={size}
      aria-label={label}
      className={`hobiui-icon-button ${className}`.trim()}
    >
      {icon}
    </Button>
  );

  if (typeof tooltip === "string" && tooltip !== label) {
    return <Tooltip content={tooltip}>{buttonEl}</Tooltip>;
  }

  if (tooltip) {
    return (
      <span className="hobiui-icon-button__wrap">
        {buttonEl}
        <span className="hobiui-icon-button__hint" aria-hidden="true">
          {label}
        </span>
      </span>
    );
  }

  return buttonEl;
}

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible label for the connected control group. */
  "aria-label"?: string;
  /** Weld adjacent buttons with shared 1px hairline seams (default true). */
  attached?: boolean;
  children: ReactNode;
}

/** Connected segmented button group with unified hairline borders and focus elevation. */
export function ButtonGroup({
  attached = true,
  className = "",
  role = "group",
  children,
  ...props
}: ButtonGroupProps) {
  const classes = [
    "hobiui-button-group",
    attached ? "hobiui-button-group--attached" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...props} role={role} className={classes}>
      {children}
    </div>
  );
}

export interface SplitButtonItem {
  id: string;
  label: string;
  onSelect: () => void;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
}

export interface SplitButtonProps {
  /** Primary button label. */
  label: string;
  /** Primary button click handler. */
  onClick: () => void;
  /** Secondary actions inside the tethered dropdown menu. */
  items: SplitButtonItem[];
  variant?: Extract<ButtonVariant, "solid" | "signal" | "tactile" | "hairline" | "outline">;
  size?: ButtonSize;
  disabled?: boolean;
  /** Accessible label for the dropdown trigger (defaults to localized "More actions"). */
  menuLabel?: string;
  className?: string;
}

/** Split action button pairing a primary keycap with an architectural dropdown menu. */
export function SplitButton({
  label,
  onClick,
  items,
  variant = "tactile",
  size = "md",
  disabled = false,
  menuLabel,
  className = "",
}: SplitButtonProps) {
  const { messages } = useHobiLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocusRef = useRef<number | null>(null);
  const menuId = useId();
  const triggerId = useId();

  const resolvedMenuLabel = menuLabel ?? messages.button.splitMenuLabel;

  const focusEnabledItem = (targetIndex: number) => {
    const enabled = items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => !item.disabled);
    if (enabled.length === 0) return;

    const clamped = ((targetIndex % enabled.length) + enabled.length) % enabled.length;
    itemRefs.current[enabled[clamped].idx]?.focus();
  };

  useEffect(() => {
    if (!open || pendingFocusRef.current === null) return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    focusEnabledItem(target);
  });

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [open]);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      pendingFocusRef.current = event.key === "ArrowUp" ? -1 : 0;
      setOpen(true);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const currentItemIdx = itemRefs.current.findIndex((el) => el === document.activeElement);
    const currentEnabledPos = enabledIndices.indexOf(currentItemIdx);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusEnabledItem(currentEnabledPos + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusEnabledItem(currentEnabledPos <= 0 ? enabledIndices.length - 1 : currentEnabledPos - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusEnabledItem(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusEnabledItem(enabledIndices.length - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={`hobiui-split-button ${className}`.trim()}>
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        className="hobiui-split-button__primary"
        onClick={onClick}
      >
        {label}
      </Button>
      <Button
        ref={triggerRef}
        id={triggerId}
        variant={variant}
        size={size}
        disabled={disabled}
        active={open}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={resolvedMenuLabel}
        className="hobiui-split-button__trigger"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <svg
          viewBox="0 0 24 24"
          width={16}
          height={16}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="square"
          strokeLinejoin="miter"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          className="hobiui-split-button__menu"
          onKeyDown={handleMenuKeyDown}
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={`hobiui-split-button__item ${
                item.destructive ? "hobiui-split-button__item--destructive" : ""
              }`.trim()}
              onClick={() => {
                setOpen(false);
                item.onSelect();
                triggerRef.current?.focus();
              }}
            >
              <span>{item.label}</span>
              {item.shortcut && (
                <kbd className="hobiui-button__kbd" aria-hidden="true">
                  {item.shortcut}
                </kbd>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
