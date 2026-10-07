"use client";

import { ChevronDown } from "lucide-react";

import { useAccountScope } from "@/hooks/use-account-scope";
import { demoScopeOptions } from "@/lib/demo/scope-options";
import { scopeToQuery } from "@/lib/domain/scope";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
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
  onValueChange,
}: {
  label: string;
  value: string;
  options: readonly { id: string; label: string }[];
  onValueChange: (value: string) => void;
}) {
  const selected =
    options.find((option) => option.id === value)?.label ?? value;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "h-8 max-w-full min-w-0 justify-between gap-2 rounded-sm px-2 text-[13px] hover:bg-secondary",
        )}
        aria-label={`${label}: ${selected}`}
      >
        <span className="truncate">{selected}</span>
        <ChevronDown
          className="size-3 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-56 rounded-sm border border-border shadow-sm"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
            {options.map((option) => (
              <DropdownMenuRadioItem
                key={option.id}
                value={option.id}
                className="min-h-9 rounded-sm px-2"
              >
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <p className="border-t border-border px-2 py-2 text-xs leading-5 text-muted-foreground">
          One synthetic account is available.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppHeader() {
  const { query, setQuery, scope, isDemoAccountSelected } = useAccountScope();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card">
      <div className="mx-auto flex min-h-[76px] w-full max-w-[1680px] flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 md:px-8">
        <SidebarTrigger
          className="size-8 shrink-0 rounded-sm text-muted-foreground"
          aria-label="Toggle sidebar"
        />
        <p className="text-xs font-semibold tracking-[0.12em] uppercase">
          Control Tower
        </p>
        <span className="hidden h-6 w-px bg-border xl:block" aria-hidden />
        <nav
          className="flex min-w-0 basis-full flex-wrap items-center gap-x-1 gap-y-1 sm:ml-11 sm:basis-auto xl:ml-0 xl:flex-1"
          aria-label="Account scope"
        >
          <ScopeMenu
            label="Cedant"
            value={query.cedant}
            options={demoScopeOptions.cedants}
            onValueChange={(cedant) => setQuery({ ...query, cedant })}
          />
          <span className="text-muted-foreground" aria-hidden>
            ·
          </span>
          <ScopeMenu
            label="Treaty"
            value={query.treaty}
            options={demoScopeOptions.treaties}
            onValueChange={(treaty) => setQuery({ ...query, treaty })}
          />
          <span className="text-muted-foreground" aria-hidden>
            ·
          </span>
          <ScopeMenu
            label="Currency"
            value={query.currency}
            options={demoScopeOptions.currencies}
            onValueChange={() => setQuery({ ...query, currency: "IDR" })}
          />
          <div className="ml-auto border-l border-border pl-2">
            <ScopeMenu
              label="Quarter"
              value={query.period}
              options={demoScopeOptions.periods}
              onValueChange={(period) => setQuery({ ...query, period })}
            />
          </div>
        </nav>
      </div>
      {!isDemoAccountSelected ? (
        <div
          className="flex flex-wrap items-center gap-2 border-t border-border bg-secondary px-4 py-2 text-xs md:px-8"
          role="status"
        >
          <p>
            No demo account matches the requested scope. The preview below
            describes the demo reference account.
          </p>
          <button
            type="button"
            className="font-medium text-primary underline underline-offset-4"
            onClick={() => setQuery(scopeToQuery(scope))}
          >
            Restore demo scope
          </button>
        </div>
      ) : null}
    </header>
  );
}
