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
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEMO_ROLE = "TA analyst";

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-1 py-1.5">
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-accent text-sm font-semibold text-sidebar-accent-foreground"
            aria-hidden
          >
            R
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-lg leading-6 font-semibold tracking-tight">REVEAL</p>
            <p className="text-xs leading-4 text-muted-foreground">
              Technical Accounting
            </p>
            <p className="text-xs leading-4 text-muted-foreground">RE:TRUTH</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.id}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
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
                          className="h-10"
                        >
                          <Icon />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                        <SidebarMenuBadge>
                          <Badge
                            variant="outline"
                            className="h-5 rounded-sm px-1.5 text-xs font-medium uppercase"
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
                        tooltip={item.title}
                        render={<Link href={item.href ?? "/overview"} />}
                        className={cn(
                          "h-10 border-l-2 border-l-transparent",
                          "data-active:border-l-primary data-active:bg-surface-selected data-active:text-sidebar-foreground"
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
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <BackendHealthIndicator />
        <SidebarSeparator />
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-9 w-full justify-start gap-2 px-2 text-xs group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
            )}
          >
            <UserRound className="size-4" />
            <span className="truncate group-data-[collapsible=icon]:hidden">
              Demo role · {DEMO_ROLE}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56">
            <DropdownMenuLabel>Demo role</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={DEMO_ROLE}>
              <DropdownMenuRadioItem value={DEMO_ROLE}>
                {DEMO_ROLE}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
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
