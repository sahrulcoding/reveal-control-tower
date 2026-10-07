import type { OverviewFixture } from "@/lib/demo/types";
import { formatDisplayDate } from "@/lib/formatting/datetime";
import { OverviewSection } from "./overview-section";

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Jakarta",
});

export function RecentActivity({ fixture }: { fixture: OverviewFixture }) {
  const events = [...fixture.recentActivity].sort(
    (a, b) => Date.parse(b.at) - Date.parse(a.at),
  );
  return (
    <OverviewSection
      id="recent-activity"
      number="07"
      title="Recent activity"
      aside="DEMO activity · newest first"
    >
      <ol className="border-y border-border bg-card px-5 md:px-6">
        {events.map((event) => (
          <li
            key={event.id}
            className="grid grid-cols-[72px_1fr] gap-4 border-b border-border py-5 last:border-b-0 md:grid-cols-[100px_1fr_140px]"
          >
            <time
              dateTime={event.at}
              className="text-sm font-medium tabular-nums"
            >
              {timeFormatter.format(new Date(event.at))}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                WIB
              </span>
            </time>
            <div className="relative border-l border-border pl-4">
              <span
                className="absolute top-1.5 -left-[3px] size-[5px] rounded-full bg-border-control"
                aria-hidden
              />
              <p className="text-sm leading-6 font-medium">{event.summary}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDisplayDate(event.at)} · {fixture.provenance.runId}
              </p>
            </div>
            <p className="col-start-2 text-xs text-muted-foreground md:col-start-auto md:text-right">
              {event.actor}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Fixed synthetic events. No real employee action or live audit feed is
        represented.
      </p>
    </OverviewSection>
  );
}
