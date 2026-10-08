"use client";

import { Suspense, type CSSProperties, type ReactNode } from "react";

import { DemoProvider } from "@/components/demo/demo-provider";
import { DemoDrawer } from "@/components/demo/demo-drawer";

import { AppHeader } from "@/components/shell/app-header";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { ProvenanceStrip } from "@/components/shell/provenance-strip";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-muted-foreground">
          Loading control center…
        </div>
      }
    >
      <DemoProvider>
        <TooltipProvider delay={350}>
          <SidebarProvider
            style={
              {
                "--sidebar-width": "232px",
                "--sidebar-width-icon": "64px",
              } as CSSProperties
            }
          >
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
            >
              Skip to main content
            </a>
            <AppSidebar />
            <SidebarInset className="min-w-0 bg-background">
              <Suspense
                fallback={
                  <header className="flex min-h-[76px] items-center border-b border-border bg-card px-8 text-sm text-muted-foreground">
                    Loading scope…
                  </header>
                }
              >
                <AppHeader />
              </Suspense>
              <ProvenanceStrip />
              <div
                id="main-content"
                className="flex-1 outline-none"
                tabIndex={-1}
              >
                {children}
              </div>
            </SidebarInset>
          </SidebarProvider>
          <DemoDrawer />
        </TooltipProvider>
      </DemoProvider>
    </Suspense>
  );
}
