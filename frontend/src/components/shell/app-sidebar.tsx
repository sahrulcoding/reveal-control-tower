"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRound } from "lucide-react";

import { BackendHealthIndicator } from "@/components/shell/backend-health-indicator";
import { NAV_GROUPS } from "@/components/shell/nav-config";
import { Badge } from "@/components/ui/badge";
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
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useDemo } from "@/components/demo/demo-provider";

const DEMO_ROLE = "TA analyst";

export function AppSidebar() {
  const pathname = usePathname();
  const { isAccountView, activeAccountId, accountHref, portfolioHref, view } =
    useDemo();
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="gap-0 px-5 pt-6 pb-5 group-data-[collapsible=icon]:px-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center border border-primary font-semibold text-primary"
          >
            R<span className="text-xs">/</span>
          </span>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-xl leading-6 font-semibold tracking-[-0.04em]">
              REVEAL<span className="text-primary">.</span>
            </p>
            <p className="mt-1 text-xs leading-4 text-muted-foreground">
              Technical Accounting
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3 group-data-[collapsible=icon]:mt-3">
          <span className="h-px flex-1 bg-primary" aria-hidden />
          <p className="text-xs tracking-wide text-muted-foreground group-data-[collapsible=icon]:hidden">
            RE:TRUTH
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent className="reveal-navigation px-2 pb-4">
        <nav aria-label="Main navigation">
          {NAV_GROUPS.filter(
            (group) => group.id !== "account-operations" || isAccountView,
          ).map((group) => (
            <SidebarGroup key={group.id} className="py-2">
              <SidebarGroupLabel className="mb-1 text-xs leading-4 font-medium tracking-[0.04em] text-muted-foreground uppercase">
                <span className="whitespace-normal! overflow-visible! text-clip! leading-4">
                  {group.label}
                </span>
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const href =
                      item.view && activeAccountId
                        ? accountHref(activeAccountId, item.view)
                        : portfolioHref(item.href);
                    const isActive = item.view
                      ? view === item.view
                      : Boolean(
                          item.href &&
                          (pathname === item.href ||
                            (["/statements", "/settlement"].includes(
                              item.href,
                            ) &&
                              pathname.startsWith(item.href + "/"))),
                        );

                    if (item.planned) {
                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton
                            disabled
                            aria-disabled="true"
                            title={item.plannedReason ?? undefined}
                            tooltip={`${item.title} — Planned`}
                            className="h-auto min-h-10 gap-2 py-2 pr-[58px] text-[13px]"
                          >
                            <Icon />
                            <span className="whitespace-normal! overflow-visible! text-clip! leading-4">
                              {item.title}
                            </span>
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
                          onClick={() => {
                            if (isMobile) setOpenMobile(false);
                          }}
                          render={<Link href={href} />}
                          className={cn(
                            "h-10 gap-2 border-l-[3px] border-l-transparent text-[13px]",
                            "data-active:border-l-primary data-active:bg-surface-selected data-active:font-semibold data-active:text-sidebar-foreground",
                          )}
                        >
                          <Icon />
                          <span className="whitespace-normal! overflow-visible! text-clip! leading-4">
                            {item.title}
                          </span>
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
        <div
          className="flex h-9 items-center gap-2 px-1 text-xs group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
          aria-label={`Sandbox role: ${DEMO_ROLE}`}
          title="Role-level demo identity; no authentication or access control"
        >
          <UserRound className="size-4 shrink-0" aria-hidden />
          <span className="truncate group-data-[collapsible=icon]:hidden">
            Sandbox role · {DEMO_ROLE}
          </span>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
