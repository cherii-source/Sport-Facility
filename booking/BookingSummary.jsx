import { Link } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { formatTime, longDate } from "@/lib/slots";
import { cn } from "@/lib/utils";

function Row({ label, value }) {
  return (
    <div className="border-t border-background/10 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-background/50">{label}</p>
      <p className="mt-1 text-[13px] font-semibold leading-snug">{value || "Not selected yet"}</p>
    </div>
  );
}

export default function BookingSummary({ facility, date, slot, duration, user, onEdit, className }) {
  return (
    <aside className={cn("rounded-[1.3rem] bg-foreground p-4 text-background sm:p-5", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-background/60">Booking summary</p>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label="Start over"
            className="grid h-7 w-7 place-items-center rounded-full bg-background/10 text-background transition hover:bg-background/20"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <p className="mt-2 font-heading text-[17px] font-extrabold leading-tight tracking-[-0.02em]">
        {facility?.name || "Pick a facility"}
      </p>
      <p className="mt-0.5 text-[12px] text-background/60">{facility?.location || "BINUS Sport Center"}</p>

      <div className="mt-3">
        <Row label="Facility" value={facility ? `${facility.sport_type} · ${facility.capacity || "—"} people` : ""} />
        <Row label="Date" value={date ? longDate(date) : ""} />
        <Row
          label="Time"
          value={slot ? `${formatTime(slot.start_min)} – ${formatTime(slot.start_min + duration)}` : ""}
        />
        <Row label="Borrower" value={user?.binusian_id ? `${user.full_name} · ${user.binusian_id}` : user?.full_name} />
      </div>

      {facility && (
        <Link
          to="/facilities/$facilityId"
          params={{ facilityId: facility.id }}
          className="mt-3 inline-flex text-[11.5px] font-semibold text-background/70 underline-offset-4 hover:text-background hover:underline"
        >
          View facility details
        </Link>
      )}
    </aside>
  );
}