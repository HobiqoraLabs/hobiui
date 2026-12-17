import type { ComponentPropsWithoutRef } from "react";

export interface IconProps extends ComponentPropsWithoutRef<"svg"> {
  size?: number | string;
  title?: string;
  /** Renders the filled/selected icon state when true. */
  active?: boolean;
  /** Visual variant; `"filled"` matches `active={true}`. */
  variant?: "outline" | "filled";
}
