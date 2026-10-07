"use client";

import { ChevronDown } from "lucide-react";

import { useAccountScope } from "@/hooks/use-account-scope";
import { demoScopeOptions, overviewFixture } from "@/lib/demo/overview-fixture";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

function ScopeMenu({
  label,
  value,
  options,
}: {
  label: string;
  value: string;
  options: readonly { id: string; label: string }[];
}) {
  const selected = options.find((option) => option.id === value)?.label ?? value;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-9 max-w-[220px] justify-between gap-2 border-border-control bg-card"
        )}
        aria-label={label}
      >
        <span className="truncate">
          <span className="mr-1.5 text-muted-foreground">{label}</span>
          {selected}
        </span>
        <ChevronDown className="size-4 shrink-0 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.id} value={option.id}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          One synthetic account in this iteration.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppHeader() {
  const { query } = useAccountScope();
  const scope = overviewFixture.scope;

  return (
    <header className="sticky top-0 z-20 flex min-h-14 items-center gap-3 border-b border-sidebar-border bg-background px-3 md:px-6">
      <SidebarTrigger className="shrink-0" aria-label="Toggle sidebar" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Control Tower</p>
        <p className="truncate text-xs text-muted-foreground">
          {scope.accountId} · {scope.cedantName}
        </p>
      </div>
      <nav
        className="flex flex-wrap items-center justify-end gap-2"
        aria-label="Account scope"
      >
        <ScopeMenu
          label="Cedant"
          value={query.cedant}
          options={demoScopeOptions.cedants}
        />
        <ScopeMenu
          label="Quarter"
          value={query.period}
          options={demoScopeOptions.periods}
        />
        <ScopeMenu
          label="Scope"
          value={`${query.treaty}:${query.currency}`}
          options={[
            {
              id: `${scope.treatyId}:${scope.currency}`,
              label: `${scope.treatyName} · ${scope.currency}`,
            },
          ]}
        />
      </nav>
    </header>
  );
}
