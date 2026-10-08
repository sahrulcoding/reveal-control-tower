"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/shared/brand-lockup";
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
      <SidebarHeader className="gap-0 px-5 pt-4 pb-4 group-data-[collapsible=icon]:px-3">
        <Link
          href={portfolioHref()}
          aria-label="IndonesiaRe — REVEAL home"
          onClick={() => {
            if (isMobile) setOpenMobile(false);
          }}
          className="sidebar-brand"
        >
          <BrandLogo />
          <div className="mt-2 group-data-[collapsible=icon]:hidden">
            <p className="text-base font-semibold tracking-tight">
              REVEAL<span className="text-primary">.</span>
            </p>
            <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
              Technical Accounting Control Tower
            </p>
          </div>
        </Link>
        <span className="mt-4 h-px w-full bg-primary" aria-hidden />
      </SidebarHeader>

      <SidebarContent className="reveal-navigation px-2 pb-4">
        <nav aria-label="Main navigation">
          {NAV_GROUPS.map((group) => (
            <SidebarGroup key={group.id} className="py-2">
              <SidebarGroupLabel className="mb-1 text-xs leading-4 font-medium tracking-[0.04em] text-muted-foreground uppercase">
                <span className="whitespace-normal! overflow-visible! text-clip! leading-4">
                  {group.label}
                </span>
              </SidebarGroupLabel>
              <SidebarGroupContent>
                {group.id === "account-operations" && !isAccountView && (
                  <Link
                    href={portfolioHref("/accounts")}
                    className="mb-2 block px-2 text-[11px] leading-5 text-muted-foreground underline underline-offset-4 group-data-[collapsible=icon]:hidden"
                  >
                    Choose an account to process
                  </Link>
                )}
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
                            (["/statements", "/settlement", "/accounts"].includes(
                              item.href,
                            ) &&
                              pathname.startsWith(item.href + "/"))),
                        );

                    if (item.view && !isAccountView) {
                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton
                            disabled
                            aria-disabled="true"
                            tooltip={`${item.title} · choose an account first`}
                            title="Choose an account in Accounts to use this module"
                            className="h-10 gap-2 text-[13px]"
                          >
                            <Icon />
                            <span>{item.title}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    }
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
          title="Responsible role; sandbox identity without production authentication"
        >
          <UserRound className="size-4 shrink-0" aria-hidden />
          <span className="truncate group-data-[collapsible=icon]:hidden">
            Role · {DEMO_ROLE}
          </span>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
