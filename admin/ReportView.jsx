import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import ReportCharts from "@/components/admin/ReportCharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import { currentMonthKey, monthLabel, monthRange } from "@/lib/slots";

const TYPE_LABEL = { student: "Students", lecturer: "Lecturers", staff: "Staff" };

export default function ReportView() {
  const [month, setMonth] = useState(currentMonthKey());
  const { start, end, days } = monthRange(month);

  const { data = [], isLoading } = useQuery({
    queryKey: ["report", month],
    queryFn: async () => {
      const page = await base44.entities.Booking.filter({ date: { $gte: start, $lte: end } }, { limit: 1000 });
      return page?.items ?? [];
    },
  });

  const confirmed = useMemo(() => data.filter((booking) => booking.status === "confirmed"), [data]);
  const cancelled = useMemo(() => data.filter((booking) => booking.status === "cancelled"), [data]);

  const byFacility = useMemo(() => {
    const map = new Map();
    confirmed.forEach((booking) => {
      const key = booking.facility_name || "Unknown";
      map.set(key, (map.get(key) || 0) + 1);
    });
    return [...map.entries()].map(([name, bookings]) => ({ name, bookings })).sort((a, b) => b.bookings - a.bookings);
  }, [confirmed]);

  const byDay = useMemo(() => {
    const counts = new Array(days).fill(0);
    confirmed.forEach((booking) => {
      const day = Number(String(booking.date).slice(8, 10));
      if (day >= 1 && day <= days) counts[day - 1] += 1;
    });
    return counts.map((count, index) => ({ day: String(index + 1), bookings: count }));
  }, [confirmed, days]);

  const topUsers = useMemo(() => {
    const map = new Map();
    confirmed.forEach((booking) => {
      const key = booking.user_id || booking.user_email;
      const current = map.get(key) || {
        name: booking.user_name || booking.user_email || "Unknown",
        binusian_id: booking.binusian_id || "—",
        member_type: booking.member_type || "student",
        count: 0,
      };
      current.count += 1;
      map.set(key, current);
    });
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 6);
  }, [confirmed]);

  const memberSplit = useMemo(() => {
    const split = { student: 0, lecturer: 0, staff: 0 };
    confirmed.forEach((booking) => {
      const type = booking.member_type || "student";
      if (split[type] !== undefined) split[type] += 1;
    });
    return split;
  }, [confirmed]);

  const peakHour = useMemo(() => {
    const map = new Map();
    confirmed.forEach((booking) => map.set(booking.start_time, (map.get(booking.start_time) || 0) + 1));
    const best = [...map.entries()].sort((a, b) => b[1] - a[1])[0];
    return best ? best[0] : "—";
  }, [confirmed]);

  const uniqueUsers = new Set(confirmed.map((booking) => booking.user_id || booking.user_email)).size;
  const cancelRate = data.length ? Math.round((cancelled.length / data.length) * 100) : 0;

  function exportCsv() {
    const header = ["Booking ID", "Facility", "Sport", "Date", "Start", "End", "Binusian ID", "Name", "Type", "Status", "Purpose"];
    const rows = [...data]
      .sort((a, b) => (a.date === b.date ? a.start_min - b.start_min : a.date < b.date ? -1 : 1))
      .map((booking) => [
        booking.booking_code,
        booking.facility_name,
        booking.sport_type,
        booking.date,
        booking.start_time,
        booking.end_time,
        booking.binusian_id,
        booking.user_name,
        booking.member_type,
        booking.status,
        booking.purpose,
      ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `binus-sport-bookings-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const kpis = [
    { label: "Bookings", value: confirmed.length },
    { label: "Unique Binusians", value: uniqueUsers },
    { label: "Cancellation rate", value: `${cancelRate}%` },
    { label: "Peak start", value: peakHour },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Sport center</p>
          <h1 className="mt-1.5 font-heading text-[1.8rem] font-extrabold tracking-[-0.03em] sm:text-[2.1rem]">
            Monthly report
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{monthLabel(month)} · {confirmed.length} confirmed bookings</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value || currentMonthKey())}
            className="tabular h-10 w-[160px] bg-card"
          />
          <Button variant="outline" className="h-10 rounded-full px-4" onClick={exportCsv} disabled={!data.length}>
            <Download className="mr-1.5 h-4 w-4" /> CSV
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-6 grid h-40 place-items-center rounded-[1.15rem] border border-border bg-card">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {kpis.map((kpi) => (
              <div key={kpi.label} className="rounded-[1.1rem] border border-border/80 bg-card px-4 py-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{kpi.label}</p>
                <p className="tabular mt-1 font-heading text-2xl font-extrabold tracking-tight">{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <ReportCharts byFacility={byFacility} byDay={byDay} />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[1.15rem] border border-border/80 bg-card p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Most active Binusians</p>
              {topUsers.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">No bookings this month.</p>
              ) : (
                <table className="mt-2 w-full text-left text-[13px]">
                  <tbody>
                    {topUsers.map((person) => (
                      <tr key={person.binusian_id + person.name} className="border-b border-border/60 last:border-0">
                        <td className="py-2">
                          <span className="block font-semibold">{person.name}</span>
                          <span className="tabular block text-[11px] text-muted-foreground">
                            {person.binusian_id} · {TYPE_LABEL[person.member_type] || person.member_type}
                          </span>
                        </td>
                        <td className="tabular py-2 text-right font-bold">{person.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="rounded-[1.15rem] border border-border/80 bg-card p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Who is booking</p>
              <div className="mt-3 space-y-2.5">
                {Object.entries(memberSplit).map(([type, count]) => {
                  const share = confirmed.length ? Math.round((count / confirmed.length) * 100) : 0;
                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="font-semibold">{TYPE_LABEL[type]}</span>
                        <span className="tabular text-muted-foreground">
                          {count} · {share}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 border-t border-border/70 pt-3 text-[12px] text-muted-foreground">
                {cancelled.length} cancelled booking{cancelled.length === 1 ? "" : "s"} this month.
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-[1.15rem] border border-border/80 bg-card">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">All bookings</p>
              <span className="text-[11px] text-muted-foreground">{data.length} records</span>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b border-border text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="px-4 py-2">Booking ID</th>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Time</th>
                    <th className="px-4 py-2">Facility</th>
                    <th className="px-4 py-2">Binusian</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...data]
                    .sort((a, b) => (a.date === b.date ? a.start_min - b.start_min : a.date < b.date ? -1 : 1))
                    .map((booking) => (
                      <tr key={booking.id} className="border-b border-border/60 last:border-0">
                        <td className="px-4 py-2 font-mono text-[11px] font-bold">{booking.booking_code}</td>
                        <td className="tabular px-4 py-2">{booking.date}</td>
                        <td className="tabular px-4 py-2">
                          {booking.start_time}–{booking.end_time}
                        </td>
                        <td className="px-4 py-2">{booking.facility_name}</td>
                        <td className="px-4 py-2">
                          <span className="block">{booking.user_name || booking.user_email}</span>
                          <span className="tabular block text-[11px] text-muted-foreground">{booking.binusian_id || "—"}</span>
                        </td>
                        <td className="px-4 py-2">
                          <span
                            className={
                              booking.status === "cancelled"
                                ? "rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-rose-700"
                                : "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-700"
                            }
                          >
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}