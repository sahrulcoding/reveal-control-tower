import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Structural brand treatment, independent of any operational status. */
export function SectionHeading({
  id,
  number,
  title,
  aside,
  className,
}: {
  id: string;
  number: string;
  title: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-2", className)}>
      <span className="font-mono text-xs font-medium text-primary tabular-nums" aria-hidden>
        {number}
      </span>
      <h2 id={id} className="text-xs leading-5 font-semibold tracking-[0.1em] uppercase">
        {title}
      </h2>
      <span className="h-px min-w-6 flex-1 bg-border" aria-hidden />
      {aside ? <div className="text-xs text-muted-foreground">{aside}</div> : null}
    </div>
  );
}
