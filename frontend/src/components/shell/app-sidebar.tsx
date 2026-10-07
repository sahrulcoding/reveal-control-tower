"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRound } from "lucide-react";

import { BackendHealthIndicator } from "@/components/shell/backend-health-indicator";
import { NAV_GROUPS } from "@/components/shell/nav-config";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEMO_ROLE = "TA analyst";

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="gap-0 px-5 pt-6 pb-5 group-data-[collapsible=icon]:px-4">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex size-8 shrink-0 items-center justify-center border border-primary font-semibold text-primary">R<span className="text-xs">/</span></span>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-xl leading-6 font-semibold tracking-[-0.04em]">REVEAL<span className="text-primary">.</span></p>
            <p className="mt-1 text-xs leading-4 text-muted-foreground">Technical Accounting</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3 group-data-[collapsible=icon]:mt-3">
          <span className="h-px flex-1 bg-primary" aria-hidden />
          <p className="text-xs tracking-wide text-muted-foreground group-data-[collapsible=icon]:hidden">RE:TRUTH</p>
        </div>
      </SidebarHeader>

      <SidebarContent className="reveal-navigation px-2 pb-4">
        <nav aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.id} className="py-2">
            <SidebarGroupLabel className="mb-1 text-xs leading-4 font-medium tracking-[0.04em] text-muted-foreground uppercase">
              <span className="whitespace-normal">{group.label}</span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = Boolean(item.href && pathname.startsWith(item.href));

                  if (item.planned) {
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          disabled
                          aria-disabled="true"
                          title={item.plannedReason ?? undefined}
                          tooltip={`${item.title} — Planned`}
                          className="h-10 gap-2 pr-[58px] text-[13px]"
                        >
                          <Icon />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                        <SidebarMenuBadge>
                          <Badge
                            variant="outline"
                            className="h-5 rounded-sm border-border px-1 text-xs font-normal text-muted-foreground"
                          >
                            Planned
                          </Badge>
                        </SidebarMenuBadge>
                      </SidebarMenuItem>
                    );
                  }

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        isActive={isActive}
                        aria-current={isActive ? "page" : undefined}
                        aria-label={item.title}
                        tooltip={item.title}
                        render={<Link href={item.href ?? "/overview"} />}
                        className={cn(
                          "h-10 gap-2 border-l-[3px] border-l-transparent text-[13px]",
                          "data-active:border-l-primary data-active:bg-surface-selected data-active:font-semibold data-active:text-sidebar-foreground"
                        )}
                      >
                        <Icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-sidebar-border p-3 group-data-[collapsible=icon]:px-4">
        <BackendHealthIndicator />
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-9 w-full justify-start gap-2 rounded-sm px-1 text-xs group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
            )}
            aria-label={`Demo role: ${DEMO_ROLE}`}
          >
            <UserRound className="size-4" />
            <span className="truncate group-data-[collapsible=icon]:hidden">
              Demo role · {DEMO_ROLE}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56 rounded-sm">
            <DropdownMenuGroup>
            <DropdownMenuLabel>Demo role</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={DEMO_ROLE}>
              <DropdownMenuRadioItem value={DEMO_ROLE}>
                {DEMO_ROLE}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <p className="px-2 py-1.5 text-xs text-muted-foreground">
              Display only. Not authentication or access control.
            </p>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
