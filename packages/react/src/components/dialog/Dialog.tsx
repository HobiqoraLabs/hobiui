import {
  useEffect,
  useId,
  useRef,
  type DialogHTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "../button/Button";
import { useHobiLocale } from "../provider/HobiProvider";
import "./dialog.css";

export type DialogSize = "sm" | "md" | "lg";
export type DialogTone = "default" | "danger";

export interface DialogProps
  extends Omit<
    DialogHTMLAttributes<HTMLDialogElement>,
    "open" | "onClose" | "onCancel" | "onClick" | "title" | "children"
  > {
  open: boolean;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  tone?: DialogTone;
  initialFocusRef?: RefObject<HTMLElement | null>;
  closeLabel?: string;
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

/** Controlled architectural modal dialog built on native `<dialog>` with explicit ESC keycap close. */
export function Dialog({
  open,
  title,
  description,
  footer,
  size = "md",
  tone = "default",
  initialFocusRef,
  closeLabel,
  closeOnEscape = true,
  closeOnBackdrop = false,
  onOpenChange,
  children,
  className = "",
  ...props
}: DialogProps) {
  const { messages } = useHobiLocale();
  const resolvedCloseLabel = closeLabel ?? messages.dialog.closeLabel;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      const target =
        initialFocusRef?.current ??
        dialog.querySelector<HTMLElement>("[autofocus], [data-autofocus]");
      target?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [initialFocusRef, open]);

  const isOutsideDialog = (event: PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    if (!closeOnBackdrop || event.target !== event.currentTarget) {
      pressedOutsideRef.current = false;
      return;
    }
    pressedOutsideRef.current = isOutsideDialog(event, event.currentTarget);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDialogElement>) => {
    if (!closeOnBackdrop || !pressedOutsideRef.current) {
      pressedOutsideRef.current = false;
      return;
    }
    const outside = event.target === event.currentTarget && isOutsideDialog(event, event.currentTarget);
    pressedOutsideRef.current = false;
    if (outside && dialogRef.current?.open) dialogRef.current.close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Escape") return;
    if (!closeOnEscape) {
      event.preventDefault();
      return;
    }
    if (!event.defaultPrevented && dialogRef.current?.open) {
      event.preventDefault();
      dialogRef.current.close();
    }
  };

  const classes = [
    "hobiui-dialog",
    size !== "md" ? `hobiui-dialog--${size}` : "",
    tone === "danger" ? "hobiui-dialog--danger" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const closedBy = closeOnBackdrop ? "any" : closeOnEscape ? "closerequest" : "none";

  return (
    <dialog
      {...props}
      {...({ closedby: closedBy } as Record<string, string>)}
      ref={dialogRef}
      className={classes}
      data-size={size}
      data-tone={tone}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        if (!closeOnEscape) event.preventDefault();
      }}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onOpenChange(false);
      }}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <header className="hobiui-dialog__header">
        <div className="hobiui-dialog__heading">
          <h2 id={titleId}>{title}</h2>
          {description && <p id={descriptionId}>{description}</p>}
        </div>
        <Button
          className="hobiui-dialog__close"
          variant="tactile"
          size="sm"
          type="button"
          aria-label={resolvedCloseLabel}
          onClick={() => dialogRef.current?.close()}
        >
          <kbd className="hobiui-dialog__esc" aria-hidden="true">
            ESC
          </kbd>
        </Button>
      </header>
      <div className="hobiui-dialog__body">{children}</div>
      {footer && <footer className="hobiui-dialog__footer">{footer}</footer>}
    </dialog>
  );
}
