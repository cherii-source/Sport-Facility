import { CalendarClock, Clock3, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hasEnded, longDate } from "@/lib/slots";
import { cn } from "@/lib/utils";

const STATUS = {
  confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  cancelled: { label: "Cancelled", className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
  completed: { label: "Completed", className: "bg-secondary text-muted-foreground ring-border" },
};

export default function BookingCard({ booking, onReschedule, onCancel }) {
  const finished = hasEnded(booking);
  const cancelled = booking.status === "cancelled";
  const status = booking.status === "pending" ? {label:"Pending",className:"bg-amber-50 text-amber-800"} : cancelled ? STATUS.cancelled : finished ? STATUS.completed : STATUS.confirmed;
  const editable = !cancelled && !finished;

  return (
    <article className="rounded-[1.15rem] border border-border/80 bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            {booking.booking_code}
          </p>
          <h3 className="mt-1.5 font-heading text-[17px] font-bold tracking-[-0.015em]">{booking.facility_name}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5" /> {longDate(booking.date)}
            </span>
            <span className="tabular inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" /> {booking.start_time} – {booking.end_time}
            </span>
          </p>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ring-1 ring-inset",
            status.className,
          )}
        >
          {status.label}
        </span>
      </div>

      {booking.purpose && (
        <p className="mt-3 rounded-lg bg-secondary/70 px-3 py-2 text-[12.5px] text-muted-foreground">{booking.purpose}</p>
      )}

      {editable && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-border/70 pt-4">
          <Button variant="outline" size="sm" className="h-9 rounded-full px-3.5 text-[12.5px]" disabled={booking.status === "pending"} onClick={() => onReschedule(booking)}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reschedule
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-9 rounded-full px-3.5 text-[12.5px] text-primary hover:bg-primary/5 hover:text-primary"
            onClick={() => onCancel(booking)}
          >
            <X className="mr-1.5 h-3.5 w-3.5" /> Cancel booking
          </Button>
        </div>
      )}
    </article>
  );
}
