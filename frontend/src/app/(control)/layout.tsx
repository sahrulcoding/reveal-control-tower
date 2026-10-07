import { AppShell } from "@/components/shell/app-shell";

export default function ControlLayout({ children }: LayoutProps<"/overview">) {
  return <AppShell>{children}</AppShell>;
}
