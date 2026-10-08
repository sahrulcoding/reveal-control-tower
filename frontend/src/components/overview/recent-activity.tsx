import { displayOperation } from "@/lib/portfolio/filters";
import { Button } from "@/components/ui/button";
import type { Snapshot } from "@/lib/demo/contracts";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { useDemo } from "@/components/demo/demo-provider";
import { OverviewSection } from "./overview-section";
export function RecentActivity({ snapshot }: { snapshot: Snapshot }) {
  const { openDrawer } = useDemo();
  const events = snapshot.audit.slice(-5).reverse();
  return (
    <OverviewSection
      id="recent-activity"
      number="07"
      title="Recent activity"
      aside="Cycle activity · newest action first"
    >
      <ol className="border-y border-border bg-card px-5 md:px-6">
        {events.map((event) => (
          <li
            key={event.id}
            className="grid grid-cols-1 gap-3 border-b border-border py-4 last:border-b-0 md:grid-cols-[160px_1fr_160px]"
          >
            <time
              dateTime={event.timestamp}
              className="text-xs leading-6 font-medium tabular-nums"
            >
              {formatDisplayTimestamp(event.timestamp)}
            </time>
            <div className="border-l border-border pl-4">
              <Button
                variant="link"
                className="h-auto justify-start px-0 text-left text-sm leading-6 font-medium whitespace-normal text-foreground"
                onClick={() => openDrawer({ type: "audit", id: event.id })}
              >
                {displayOperation(event.action)}
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">
                {event.entity} · {event.runId}
              </p>
            </div>
            <p className="text-xs leading-6 text-muted-foreground md:text-right">
              {displayOperation(event.actor)}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Events use the visible demo clock. Details retain the actual action
        timestamp; seed events are marked synthetic.
      </p>
    </OverviewSection>
  );
}
