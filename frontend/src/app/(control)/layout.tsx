import { AppShell } from "@/components/shell/app-shell";

export default function ControlLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
