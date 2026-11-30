import type { ReactNode } from "react";

export type CursorName = "layout" | "copy" | "style" | "github" | "data";

type Props = {
  /** Which fake cursor carries this piece in the Agentic site. */
  cursor: CursorName;
  /** Wireframe label shown while the slot is still empty (Agentic only). */
  label: string;
  /** Fixed drag-in offset (hero follows the spec table); otherwise the engine derives one. */
  dx?: number;
  dy?: number;
  as?: "div" | "li";
  className?: string;
  pieceClassName?: string;
  children: ReactNode;
};

/**
 * A build slot. In the Liquid site it is plain layout. In the Agentic site the builder hides the
 * inner piece and a cursor drags it in; the slot keeps its size, so nothing shifts.
 */
export default function Slot({ cursor, label, dx, dy, as = "div", className = "", pieceClassName = "", children }: Props) {
  const Tag = as;
  return (
    <Tag
      className={`slot ${className}`}
      data-slot=""
      data-cursor={cursor}
      data-label={label}
      data-dx={dx}
      data-dy={dy}
    >
      <div data-piece="" className={`h-full ${pieceClassName}`}>
        {children}
      </div>
    </Tag>
  );
}
