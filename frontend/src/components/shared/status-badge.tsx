import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StatusTone } from "@/lib/domain/status";

const toneClass: Record<StatusTone, string> = {
  success: "border-transparent bg-status-success-bg text-status-success",
  warning: "border-transparent bg-status-warning-bg text-status-warning",
  danger: "border-transparent bg-status-danger-bg text-status-danger",
  info: "border-transparent bg-status-info-bg text-status-info",
  neutral: "border-transparent bg-status-neutral-bg text-status-neutral",
};

export function StatusBadge({
  tone,
  icon,
  children,
  className,
}: {
  tone: StatusTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 rounded-sm font-medium uppercase", toneClass[tone], className)}
    >
      {icon}
      {children}
    </Badge>
  );
}
