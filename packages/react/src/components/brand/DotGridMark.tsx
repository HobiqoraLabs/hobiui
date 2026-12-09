import type { SVGProps } from "react";
import "./brand.css";

export interface DotGridMarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Pixel width and height of the square mark. */
  size?: number | string;
  /** Optional accessible label when the mark stands alone without adjacent text. */
  title?: string;
  /** "mono" uses currentColor/Obsidian Ink; "civic" / "signal" highlights corner LED dots with Vermilion and Emerald. */
  tone?: "mono" | "civic" | "signal";
}

const GRID_CELLS = Array.from({ length: 64 }, (_, index) => {
  const column = index % 8;
  const row = Math.floor(index / 8);
  const isEdge = column === 0 || row === 0 || column === 7 || row === 7;
  return { index, column, row, isEdge };
});

/** Signature 8x8 Hobiqora dot-matrix emblem. */
export function DotGridMark({
  size = 28,
  title,
  tone = "mono",
  className = "",
  ...props
}: DotGridMarkProps) {
  const accessibleName = title ?? props["aria-label"];
  const isInformative = Boolean(accessibleName || props["aria-labelledby"]);

  return (
    <svg
      viewBox="0 0 33 33"
      width={size}
      height={size}
      fill="currentColor"
      role={props.role ?? (isInformative ? "img" : undefined)}
      aria-label={accessibleName}
      aria-hidden={props["aria-hidden"] ?? (isInformative ? undefined : true)}
      focusable="false"
      className={`hobiui-dot-grid ${className}`.trim()}
      {...props}
    >
      {title && <title>{title}</title>}
      {GRID_CELLS.map(({ index, column, row, isEdge }) => {
        let dotClass: string | undefined;
        if (tone === "civic" || tone === "signal") {
          if (row === 0 && column === 7) dotClass = "hobiui-dot-grid__dot--signal";
          else if (row === 7 && column === 7 && tone === "civic") dotClass = "hobiui-dot-grid__dot--emerald";
        }

        return (
          <circle
            key={index}
            cx={3 + column * 3.8}
            cy={3 + row * 3.8}
            r={isEdge ? 1.1 : 1.35}
            opacity={dotClass ? 1 : isEdge ? 0.68 : 1}
            className={dotClass}
          />
        );
      })}
    </svg>
  );
}
