import type { ReactNode } from "react";
import { SectionHeading } from "@/components/shared/section-heading";

export function OverviewSection({
  id,
  number,
  title,
  aside,
  children,
}: {
  id: string;
  number: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="min-w-0 scroll-mt-28">
      <SectionHeading id={id} number={number} title={title} aside={aside} />
      <div className="mt-4">{children}</div>
    </section>
  );
}

export const labelClass =
  "text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground";
