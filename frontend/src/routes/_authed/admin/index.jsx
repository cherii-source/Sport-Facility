import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import TimelineBoard from "@/components/admin/TimelineBoard";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import { cancelBooking } from "@/lib/server-fns";
import { jakartaNow, longDate, todayKey } from "@/lib/slots";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Today's schedule — BINUS Sport Admin" }] }),
  component: AdminToday,
});

function AdminToday() {
  const queryClient = useQueryClient();
  const cancelFn = useServerFn(cancelBooking);
  const [date, setDate] = useState(todayKey());

  const facilitiesQuery = useQuery({
    queryKey: ["facilities"],
    queryFn: () => base44.entities.Facility.list(),
  });

  const bookingsQuery = useQuery({
    queryKey: ["admin-day", date],
    queryFn: async () => {
      const page = await base44.entities.Booking.filter({ date }, { sort: "start_min", limit: 500 });
      return page?.items ?? [];
    },
  });

  const facilities = useMemo(
    () => (facilitiesQuery.data ?? []).slice().sort((a, b) => a.name.localeCompare(b.name)),
    [facilitiesQuery.data],
  );
  const bookings = bookingsQuery.data ?? [];
  const confirmed = bookings.filter((booking) => booking.status === "confirmed");
  const cancelled = bookings.filter((booking) => booking.status === "cancelled");
  const totalSlots = facilities.reduce((sum, facility) => {
    const open = Number(String(facility.open_time || "07:00").slice(0, 2)) * 60;
    const close = Number(String(facility.close_time || "21:00").slice(0, 2)) * 60;
    return sum + Math.max(0, Math.floor((close - open) / (Number(facility.slot_minutes) || 60)));
  }, 0);
  const occupancy = totalSlots ? Math.round((confirmed.length / totalSlots) * 100) : 0;
  const now = jakartaNow();

  const cancelMutation = useMutation({
    mutationFn: (booking) => cancelFn({ data: { bookingId: booking.id, reason: "Cancelled by sport center admin" } }),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin-day"] });
      queryClient.invalidateQueries({ queryKey: ["report"] });
      toast.success(`${result.booking_code} cancelled`);
    },
    onError: (error) => toast.error(error?.message || "We couldn't cancel that booking."),
  });

  const kpis = [
    { label: "Bookings", value: confirmed.length },
    { label: "Cancelled", value: cancelled.length },
    { label: "Occupancy", value: `${occupancy}%` },
    { label: "Facilities open", value: facilities.filter((facility) => facility.status === "available").length },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Sport center</p>
          <h1 className="mt-1.5 font-heading text-[1.8rem] font-extrabold tracking-[-0.03em] sm:text-[2.1rem]">
            Today's schedule
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{longDate(date)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value || todayKey())}
            className="tabular h-10 w-[170px] bg-card"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-[1.1rem] border border-border/80 bg-card px-4 py-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{kpi.label}</p>
            <p className="tabular mt-1 font-heading text-2xl font-extrabold tracking-tight">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <h2 className="mb-2.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5" /> Timeslot board
        </h2>
        {bookingsQuery.isLoading || facilitiesQuery.isLoading ? (
          <div className="grid h-40 place-items-center rounded-[1.15rem] border border-border bg-card">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <TimelineBoard facilities={facilities} bookings={confirmed} />
        )}
      </div>

      <div className="mt-8">
        <h2 className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          Bookings on this date
        </h2>
        {bookings.length === 0 ? (
          <p className="rounded-[1.15rem] border border-dashed border-border bg-card/60 px-4 py-10 text-center text-sm text-muted-foreground">
            No bookings on this date.
          </p>
        ) : (
          <div className="overflow-hidden rounded-[1.15rem] border border-border/80 bg-card">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="px-4 py-2.5">Booking ID</th>
                  <th className="px-4 py-2.5">Facility</th>
                  <th className="px-4 py-2.5">Time</th>
                  <th className="px-4 py-2.5">Binusian</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const started = booking.date < now.dateKey || (booking.date === now.dateKey && booking.start_min <= now.minutes);
                  return (
                    <tr key={booking.id} className="border-b border-border/60 last:border-0">
                      <td className="px-4 py-2.5 font-mono text-[11px] font-bold">{booking.booking_code}</td>
                      <td className="px-4 py-2.5">{booking.facility_name}</td>
                      <td className="tabular px-4 py-2.5">
                        {booking.start_time} – {booking.end_time}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="block font-semibold">{booking.user_name || booking.user_email}</span>
                        <span className="tabular block text-[11px] text-muted-foreground">
                          {booking.binusian_id || "No Binusian ID"} · {booking.member_type || "student"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em]",
                            booking.status === "cancelled"
                              ? "bg-rose-50 text-rose-700"
                              : started
                                ? "bg-secondary text-muted-foreground"
                                : "bg-emerald-50 text-emerald-700",
                          )}
                        >
                          {booking.status === "cancelled" ? "Cancelled" : booking.status === "pending" ? "Pending" : started ? "Done" : "Confirmed"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {["confirmed","pending"].includes(booking.status) && (
                          <button
                            type="button"
                            onClick={() => cancelMutation.mutate(booking)}
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:bg-primary/5"
                          >
                            <X className="h-3 w-3" /> Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
