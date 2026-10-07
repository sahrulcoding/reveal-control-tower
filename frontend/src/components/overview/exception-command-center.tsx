import type { Snapshot } from "@/lib/demo/contracts";
import { ValidationQueue } from "@/components/demo/demo-panels";
import { OverviewSection } from "./overview-section";
export function ExceptionCommandCenter({ snapshot }: { snapshot: Snapshot }) {
  const exceptions = snapshot.validation.filter(
    (result) => result.status === "blocked",
  );
  return (
    <OverviewSection
      id="exception-command-center"
      number="03"
      title="Exception command center"
      aside={`${snapshot.blockingCount} blocker remains`}
    >
      {exceptions.length ? (
        <ValidationQueue results={exceptions} />
      ) : (
        <div className="border-y border-border bg-card p-5">
          <p className="text-base font-medium text-status-success">
            Premium exception resolved
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Controlled values now agree with the demo rule. Review the release
            checklist; resolving premium validation does not bypass other
            controls.
          </p>
        </div>
      )}
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Responsible role: {snapshot.responsibleRole}. Severity describes the
        rule; workflow state and monetary difference remain separate.
      </p>
    </OverviewSection>
  );
}
