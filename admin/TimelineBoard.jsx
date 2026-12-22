import { useMemo } from "react";
import { formatTime, parseTime } from "@/lib/slots";
import { cn } from "@/lib/utils";

export default function TimelineBoard({ facilities = [], bookings = [] }) {
  const starts = useMemo(() => {
    const set = new Set();
    facilities.forEach((facility) => {
      const open = parseTime(facility.open_time || "07:00");
      const close = parseTime(facility.close_time || "21:00");
      const step = Number(facility.slot_minutes) || 60;
      for (let start = open; start + step <= close; start += step) set.add(start);
    });
    return [...set].sort((a, b) => a - b);
  }, [facilities]);

  const byFacility = useMemo(() => {
    const map = new Map();
    bookings.forEach((booking) => {
      if (!map.has(booking.facility_id)) map.set(booking.facility_id, []);
      map.get(booking.facility_id).push(booking);
    });
    return map;
  }, [bookings]);

  if (!facilities.length) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-card/60 px-4 py-10 text-center text-sm text-muted-foreground">
        No facilities yet — add one to start taking bookings.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[1.15rem] border border-border/80 bg-card">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border">
            <th className="sticky left-0 z-10 min-w-[150px] bg-card px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Facility
            </th>
            {starts.map((start) => (
              <th
                key={start}
                className="tabular min-w-[86px] px-2 py-2.5 text-center text-[11px] font-bold text-muted-foreground"
              >
                {formatTime(start)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {facilities.map((facility) => {
            const rows = byFacility.get(facility.id) ?? [];
            const open = parseTime(facility.open_time || "07:00");
            const close = parseTime(facility.close_time || "21:00");
            return (
              <tr key={facility.id} className="border-b border-border/60 last:border-0">
                <th className="sticky left-0 z-10 bg-card px-3 py-2.5 text-left align-middle">
                  <span className="block text-[13px] font-bold leading-tight">{facility.name}</span>
                  <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {facility.sport_type}
                  </span>
                </th>
                {starts.map((start) => {
                  const inHours = start >= open && start < close;
                  const booking = inHours
                    ? rows.find((item) => item.start_min <= start && item.end_min > start)
                    : null;
                  return (
                    <td key={start} className="px-1 py-1.5 align-middle">
                      {!inHours ? (
                        <div className="h-[38px] rounded-lg bg-secondary/40" />
                      ) : booking ? (
                        <div
                          className="h-[38px] overflow-hidden rounded-lg bg-primary/10 px-1.5 py-1 ring-1 ring-inset ring-primary/20"
                          title={`${booking.booking_code} · ${booking.user_name || booking.user_email} · ${booking.start_time}–${booking.end_time}`}
                        >
                          <span className="tabular block truncate font-mono text-[9.5px] font-bold text-primary">
                            {booking.booking_code.replace("BK-", "")}
                          </span>
                          <span className="tabular block truncate text-[9px] font-medium text-foreground/70">
                            {booking.binusian_id || booking.user_name || "—"}
                          </span>
                        </div>
                      ) : (
                        <div className="h-[38px] rounded-lg border border-dashed border-border/70 bg-background/40" />
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center gap-4 border-t border-border px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className={cn("h-2.5 w-2.5 rounded bg-primary/20 ring-1 ring-inset ring-primary/30")} /> Booked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border border-dashed border-border" /> Free
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-secondary/60" /> Outside hours
        </span>
      </div>
    </div>
  );
}