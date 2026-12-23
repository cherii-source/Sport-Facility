import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CalendarDays, Clock3, MapPin, Users } from "lucide-react";
import StudentLayout from "@/components/layout/StudentLayout";
import DateStrip from "@/components/booking/DateStrip";
import SlotGrid from "@/components/booking/SlotGrid";
import BookingDialog from "@/components/booking/BookingDialog";
import { Image } from "@/components/ui/image";
import { getAvailability } from "@/lib/server-fns";
import { longDate, todayKey } from "@/lib/slots";

export const Route = createFileRoute("/_authed/facilities/$facilityId")({
  ssr: false,
  head: () => ({ meta: [{ title: "Reserve a facility — BINUS Sport" }] }),
  component: FacilityDetail,
});

function FacilityDetail() {
  const { facilityId } = Route.useParams();
  const [date, setDate] = useState(todayKey());
  const [slot, setSlot] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const availabilityFn = useServerFn(getAvailability);
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["availability", facilityId, date],
    queryFn: () => availabilityFn({ data: { facilityId, date } }),
  });

  const facility = data?.facility;
  const slots = data?.slots ?? [];
  const free = slots.filter((item) => item.status === "available").length;

  return (
    <StudentLayout>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> All facilities
        </Link>

        {error ? (
          <div className="mt-6 rounded-[1.2rem] border border-border bg-card px-6 py-14 text-center">
            <p className="font-heading text-lg font-bold">This facility isn't available</p>
            <p className="mt-1 text-sm text-muted-foreground">{error.message}</p>
          </div>
        ) : isLoading || !facility ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="aspect-[16/10] animate-pulse rounded-[1.3rem] bg-secondary" />
            <div className="h-[420px] animate-pulse rounded-[1.3rem] bg-secondary" />
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <div className="relative overflow-hidden rounded-[1.3rem] border border-border/70 bg-muted">
                {facility.image_url ? (
                  <Image
                    src={facility.image_url}
                    alt={facility.name}
                    fittingType="fill"
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : (
                  <div className="aspect-[16/10] w-full bg-gradient-to-br from-secondary via-accent to-muted" />
                )}
                <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
                  {facility.sport_type}
                </span>
              </div>

              <h1 className="mt-5 font-heading text-[1.9rem] font-extrabold leading-tight tracking-[-0.03em] sm:text-[2.2rem]">
                {facility.name}
              </h1>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {facility.location || "Campus area"}
                </span>
                <span className="tabular inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5" /> {facility.open_time} – {facility.close_time}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Up to {facility.capacity || "—"} people
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" /> {facility.slot_minutes || 60}-minute slots
                </span>
              </div>

              {facility.description && (
                <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">{facility.description}</p>
              )}

              {facility.notes && (
                <div className="mt-6 rounded-[1.1rem] border border-border/80 bg-card p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">House rules</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/80">{facility.notes}</p>
                </div>
              )}
            </div>

            <div className="rounded-[1.3rem] border border-border/80 bg-card p-4 sm:p-5 lg:sticky lg:top-20">
              <div className="flex items-baseline justify-between">
                <h2 className="font-heading text-base font-bold tracking-[-0.01em]">Pick a slot</h2>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {isFetching ? "Updating…" : `${free} free`}
                </span>
              </div>

              {facility.status !== "available" && (
                <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5 text-[12.5px] font-medium text-amber-800">
                  This facility is {facility.status === "maintenance" ? "under maintenance" : "closed"} and can't be booked right now.
                </p>
              )}

              <div className="mt-4">
                <DateStrip value={date} onChange={(next) => setDate(next)} />
              </div>

              <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {longDate(date)}
              </p>

              <div className="mt-2.5 max-h-[46vh] overflow-y-auto pr-0.5">
                <SlotGrid
                  slots={slots}
                  loading={isLoading}
                  columns={2}
                  onSelect={(picked) => {
                    setSlot(picked);
                    setDialogOpen(true);
                  }}
                />
              </div>

              <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
                Up to 2 bookings per day. Slots close 15 minutes before they start.
              </p>
            </div>
          </div>
        )}
      </div>

      {facility && (
        <BookingDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          facility={facility}
          date={date}
          slots={slots}
          slot={slot}
        />
      )}
    </StudentLayout>
  );
}
