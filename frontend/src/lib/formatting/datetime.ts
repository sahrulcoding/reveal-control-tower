const DISPLAY_TIME_ZONE = "Asia/Jakarta";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: DISPLAY_TIME_ZONE,
});

const timestampFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: DISPLAY_TIME_ZONE,
});

function formatEnGbDate(iso: string | number | Date): string {
  return dateFormatter.format(new Date(iso)).replace(",", "");
}

export function formatDisplayDate(isoDate: string): string {
  return formatEnGbDate(isoDate);
}

export function formatDisplayTimestamp(isoTimestamp: string | number | Date): string {
  const formatted = timestampFormatter.format(new Date(isoTimestamp));
  return `${formatted.replace(",", "")} WIB`;
}
