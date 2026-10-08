import type { LucideIcon } from "lucide-react";
import {
  Building2,
  ClipboardList,
  Files,
  History,
  ListChecks,
  Scale,
  Shield,
  Upload,
  Wallet,
  Workflow,
  BarChart3,
  Database,
} from "lucide-react";
import type { WorkspaceView } from "@/lib/portfolio/filters";
export type NavItem = {
  title: string;
  href?: string;
  icon: LucideIcon;
  planned: boolean;
  plannedReason: string | null;
  view?: WorkspaceView;
};
export type NavGroup = { id: string; label: string; items: NavItem[] };
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "control",
    label: "Control center",
    items: [
      {
        title: "Overview",
        href: "/overview",
        icon: Shield,
        planned: false,
        plannedReason: null,
      },
      {
        title: "Accounts",
        href: "/accounts",
        icon: Building2,
        planned: false,
        plannedReason: null,
      },
      {
        title: "My Work",
        icon: Workflow,
        planned: true,
        plannedReason:
          "Assigned-work queues are planned; use the portfolio work queue.",
      },
    ],
  },
  {
    id: "account-operations",
    label: "Account operations",
    items: [
      {
        title: "Data Intake",
        icon: Upload,
        view: "intake",
        planned: false,
        plannedReason: null,
      },
      {
        title: "Data Quality",
        icon: BarChart3,
        view: "quality",
        planned: false,
        plannedReason: null,
      },
      {
        title: "Validation",
        icon: ListChecks,
        view: "validation",
        planned: false,
        plannedReason: null,
      },
      {
        title: "Reconciliation",
        icon: Scale,
        view: "reconciliation",
        planned: false,
        plannedReason: null,
      },
      {
        title: "Claims Review",
        icon: ClipboardList,
        view: "claims",
        planned: false,
        plannedReason: null,
      },
      {
        title: "Audit Trail",
        icon: History,
        view: "audit",
        planned: false,
        plannedReason: null,
      },
    ],
  },
  {
    id: "financial",
    label: "Financial operations",
    items: [
      {
        title: "Statements",
        icon: Files,
        planned: true,
        plannedReason:
          "Portfolio statement management is planned; release controls are available inside an account.",
      },
      {
        title: "Cash & Settlement",
        icon: Wallet,
        planned: true,
        plannedReason:
          "Portfolio cash operations are planned; sandbox allocation is available inside an account.",
      },
    ],
  },
  {
    id: "evidence",
    label: "Evidence",
    items: [
      {
        title: "Source Inventory",
        href: "/sources",
        icon: Database,
        planned: false,
        plannedReason: null,
      },
    ],
  },
];
