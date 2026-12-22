import { Link } from "@tanstack/react-router";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { longDate } from "@/lib/slots";

export default function BookingConfirmed({ result, onBookAnother }) {
  return (
    <div className="rounded-[1.3rem] border border-border/80 bg-card p-6 sm:p-8">
      <div className="flex items-center gap-2 text-emerald-700">
        <CheckCircle2 className="h-5 w-5" />
        <p className="text-[11px] font-bold uppercase tracking-[0.16em]">Booking confirmed</p>
      </div>

      <h2 className="mt-3 font-heading text-[1.7rem] font-extrabold leading-tight tracking-[-0.03em] sm:text-[2rem]">
        {result.facility_name}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {longDate(result.date)} · {result.start_time} – {result.end_time}
      </p>

      <div className="mt-5 rounded-xl border border-dashed border-primary/30 bg-primary/[0.04] px-4 py-3.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Booking ID</p>
        <p className="tabular mt-1 font-mono text-xl font-bold tracking-tight">{result.booking_code}</p>
        <p className="mt-1 text-[11.5px] text-muted-foreground">Show this ID at the venue counter.</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild className="h-11 flex-1">
          <Link to="/bookings">My bookings</Link>
        </Button>
        <Button variant="outline" className="h-11" onClick={onBookAnother}>
          <RotateCcw className="mr-1.5 h-4 w-4" /> Book another
        </Button>
      </div>
    </div>
  );
}