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
  "control" | "data-operations" | "financial-risk" | "evidence";

export type NavItem = {
  title: string;
  href?:
    | "/overview"
    | "/data-intake"
    | "/data-quality"
    | "/validation"
    | "/reconciliation"
    | "/claims-review"
    | "/audit-trail";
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
        href: "/data-intake",
        icon: Upload,
        planned: false,
        plannedReason: null,
      },
      {
        title: "Data Quality",
        href: "/data-quality",
        icon: BarChart3,
        planned: false,
        plannedReason: null,
      },
      {
        title: "Validation",
        href: "/validation",
        icon: ListChecks,
        planned: false,
        plannedReason: null,
      },
    ],
  },
  {
    id: "financial-risk",
    label: "Financial & Risk Controls",
    items: [
      {
        title: "Reconciliation",
        href: "/reconciliation",
        icon: Scale,
        planned: false,
        plannedReason: null,
      },
      {
        title: "Claims Review",
        href: "/claims-review",
        icon: ClipboardList,
        planned: false,
        plannedReason: null,
      },
    ],
  },
  {
    id: "evidence",
    label: "Evidence",
    items: [
      {
        title: "Audit Trail",
        href: "/audit-trail",
        icon: History,
        planned: false,
        plannedReason: null,
      },
    ],
  },
];
