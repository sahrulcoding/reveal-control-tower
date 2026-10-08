"use client";
import Link from "next/link";
import { ArrowRight, Check, CircleAlert } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useDemo } from "@/components/demo/demo-provider";
import { Button } from "@/components/ui/button";
import type { Snapshot } from "@/lib/demo/contracts";
import { accountLifecycle, type StageId } from "@/lib/workflow/lifecycle";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import type { WorkspaceView } from "@/lib/portfolio/filters";
import { filterQuery } from "@/lib/portfolio/filters";

export function AccountLifecycle({ snapshot: s }: { snapshot: Snapshot }) {
  const { accountHref, filters, view, openDrawer } = useDemo();
  const guided = useSearchParams().get("guided") === "1";
  const model = accountLifecycle(s);
  const path = usePathname();
  const currentView = path.startsWith("/statements/")
    ? "statement"
    : path.startsWith("/settlement/")
      ? "settlement"
      : view;
  const href = (stage: StageId) => {
    const path =
      stage === "statement" || stage === "settlement"
        ? `/${stage === "statement" ? "statements" : "settlement"}/${encodeURIComponent(s.scope.accountId)}?${filterQuery(filters)}`
        : accountHref(s.scope.accountId, stage as WorkspaceView);
    return guided && !path.includes("guided=1") ? `${path}&guided=1` : path;
  };
  const navigateOnly = !model.next.drawer;
  const inspectNext = () => {
    if (model.next.drawer === "exception") {
      const rule = s.validation.find((r) => r.status === "blocked");
      if (rule) openDrawer({ type: "exception", id: rule.id });
    } else if (model.next.drawer === "claim") openDrawer({ type: "claim" });
    else openDrawer({ type: "controls", kind: "release" });
  };
  return (
    <section aria-label="Account lifecycle" className="account-lifecycle mb-7">
      <div className="flex flex-wrap justify-between gap-2 border-b border-border px-4 py-3 text-xs">
        <h2 className="font-semibold">Quarterly workflow</h2>
        <span className="text-muted-foreground">
          {guided
            ? "Guided path · inspect, act, verify"
            : "Select a stage to open its workspace"}
        </span>
      </div>
      <nav aria-label="Quarterly workflow stages">
        <ol className="lifecycle-rail">
          {model.steps.map((step, index) => (
            <li key={step.id}>
              <Link
                href={href(step.id)}
                title={step.basis}
                aria-current={currentView === step.id ? "step" : undefined}
                className={`lifecycle-step lifecycle-${step.state.toLowerCase().replaceAll(" ", "-")}`}
              >
                <span className="lifecycle-number" aria-hidden>
                  {step.state === "Completed" ? (
                    <Check className="size-3.5" />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                <span className="font-semibold">{step.label}</span>
                <span className="lifecycle-state">{step.state}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <div className="current-situation">
        <div className="min-w-0">
          <p className="ops-label">Current situation · {model.current.label}</p>
          <h3 className="mt-2 text-lg font-semibold tracking-tight">
            {model.settled ? "Settlement complete" : model.next.label}
          </h3>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
            {model.next.outcome}
          </p>
        </div>
        <dl className="grid gap-2 text-xs">
          <div className="flex items-center gap-2">
            <CircleAlert
              className="size-3.5 text-muted-foreground"
              aria-hidden
            />
            <dt>Open release controls</dt>
            <dd className="ml-auto font-semibold tabular-nums">
              {model.outstanding.length}/{s.release.required}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Responsible role</dt>
            <dd>{s.responsibleRole.replace(" — Demo", "")}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Latest assessment</dt>
            <dd className="tabular-nums">
              {formatDisplayTimestamp(s.assessedAt)}
            </dd>
          </div>
        </dl>
        <Button
          className="self-center"
          aria-label={`Recommended next action: ${model.next.label}`}
          render={
            navigateOnly ? <Link href={href(model.next.stage)} /> : undefined
          }
          onClick={navigateOnly ? undefined : inspectNext}
        >
          {model.next.label}
          <ArrowRight aria-hidden />
        </Button>
      </div>
      <details className="border-t border-border px-4 text-xs text-muted-foreground">
        <summary className="cursor-pointer py-2">
          Control basis & outstanding items
        </summary>
        <ul className="grid gap-2 pb-3 md:grid-cols-2">
          {model.steps.map((step) => (
            <li key={step.id}>
              <strong>{step.label}:</strong> {step.basis}
            </li>
          ))}
        </ul>
        {model.outstanding.length > 0 && (
          <p className="pb-3">
            Pending:{" "}
            {model.outstanding
              .map((g) => g.label.replace("demo ", ""))
              .join(" · ")}
          </p>
        )}
        <p className="pb-3">
          States summarize implemented backend controls. Audit runs throughout
          the cycle. Assessment timestamps follow the historical simulation
          clock; this is not live synchronization.
        </p>
      </details>
    </section>
  );
}
