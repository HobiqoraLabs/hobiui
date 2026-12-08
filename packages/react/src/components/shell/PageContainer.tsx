import type { HTMLAttributes, ReactNode } from "react";
import "./shell.css";

export type PageContainerSize = "sm" | "md" | "lg";

export interface PageContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: PageContainerSize;
  children: ReactNode;
}

/** Centered max-width container enforcing consistent Hobiqora page margins. */
export function PageContainer({
  size = "lg",
  className = "",
  children,
  ...props
}: PageContainerProps) {
  return (
    <div
      {...props}
      className={`hobiui-page-container hobiui-page-container--${size} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
