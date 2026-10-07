import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ClipboardList,
  History,
  ListChecks,
  Scale,
  Shield,
  Upload,
} from "lucide-react";

export type NavGroupId =
  | "control"
  | "data-operations"
  | "financial-risk"
  | "evidence";

export type NavItem = {
  title: string;
  href?: "/overview";
  icon: LucideIcon;
  planned: boolean;
  plannedReason: string | null;
};

export type NavGroup = {
  id: NavGroupId;
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "control",
    label: "Control",
    items: [
      {
        title: "Overview",
        href: "/overview",
        icon: Shield,
        planned: false,
        plannedReason: null,
      },
    ],
  },
  {
    id: "data-operations",
    label: "Data Operations",
    items: [
      {
        title: "Data Intake",
        icon: Upload,
        planned: true,
        plannedReason: "Intake is not built in this iteration",
      },
      {
        title: "Data Quality",
        icon: BarChart3,
        planned: true,
        plannedReason: "Data Quality is not built in this iteration",
      },
      {
        title: "Validation",
        icon: ListChecks,
        planned: true,
        plannedReason: "Validation is not built in this iteration",
      },
    ],
  },
  {
    id: "financial-risk",
    label: "Financial & Risk Controls",
    items: [
      {
        title: "Reconciliation",
        icon: Scale,
        planned: true,
        plannedReason: "Reconciliation is not built in this iteration",
      },
      {
        title: "Claims Review",
        icon: ClipboardList,
        planned: true,
        plannedReason: "Claims Review is not built in this iteration",
      },
    ],
  },
  {
    id: "evidence",
    label: "Evidence",
    items: [
      {
        title: "Audit Trail",
        icon: History,
        planned: true,
        plannedReason: "Audit Trail is not built in this iteration",
      },
    ],
  },
];
