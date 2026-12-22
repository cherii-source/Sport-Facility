import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const STATUS = {
  available: { label: "Open", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  maintenance: { label: "Maintenance", className: "bg-amber-50 text-amber-700 ring-amber-600/20" },
  closed: { label: "Closed", className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
};

export default function FacilityCard({ facility, freeToday }) {
  const status = STATUS[facility.status] ?? STATUS.available;

  return (
    <Link
      to="/facilities/$facilityId"
      params={{ facilityId: facility.id }}
      className="group flex flex-col overflow-hidden rounded-[1.35rem] border border-border/80 bg-card transition duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-[0_24px_60px_-40px_rgba(30,20,12,0.55)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {facility.image_url ? (
          <Image
            src={facility.image_url}
            alt={facility.name}
            fittingType="fill"
            className="h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-secondary via-accent to-muted" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
          {facility.sport_type}
        </span>
        <span
          className={cn(
            "absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ring-1 ring-inset backdrop-blur",
            status.className,
          )}
        >
          {status.label}
        </span>
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between text-white">
          <span className="tabular text-[13px] font-semibold drop-shadow">
            {facility.open_time} – {facility.close_time}
          </span>
          {typeof freeToday === "number" && (
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] backdrop-blur-md">
              {freeToday > 0 ? `${freeToday} slots today` : "Fully booked today"}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-[17px] font-bold leading-snug tracking-[-0.015em]">{facility.name}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" /> {facility.location || "Campus area"}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4 text-[12px]">
          <span className="text-muted-foreground">{facility.capacity ? `Up to ${facility.capacity} people` : "All levels"}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-foreground transition group-hover:text-primary">
            Reserve <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}