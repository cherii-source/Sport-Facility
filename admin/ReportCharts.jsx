import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const axis = { fontSize: 11, fill: "hsl(var(--muted-foreground))" };

export default function ReportCharts({ byFacility, byDay }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-[1.15rem] border border-border/80 bg-card p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Bookings per facility</p>
        <div className="mt-3 h-[230px]">
          {byFacility.length === 0 ? (
            <div className="grid h-full place-items-center text-sm text-muted-foreground">No bookings this month</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byFacility.slice(0, 7)} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={axis} interval={0} height={40} angle={-12} textAnchor="end" />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axis} width={40} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--secondary))" }}
                  contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
                />
                <Bar dataKey="bookings" name="Bookings" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-[1.15rem] border border-border/80 bg-card p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Bookings per day</p>
        <div className="mt-3 h-[230px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={byDay} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id="dayFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={axis} interval={2} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axis} width={40} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
                labelFormatter={(value) => `Day ${value}`}
              />
              <Area
                type="monotone"
                dataKey="bookings"
                name="Bookings"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#dayFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}