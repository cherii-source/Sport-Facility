import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Loader2 } from "lucide-react";
import { toast } from "sonner";
import StudentLayout from "@/components/layout/StudentLayout";
import BookingCard from "@/components/booking/BookingCard";
import RescheduleDialog from "@/components/booking/RescheduleDialog";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { cancelBooking } from "@/lib/server-fns";
import { hasEnded } from "@/lib/slots";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/bookings")({
  ssr: false,
  head: () => ({ meta: [{ title: "My bookings — BINUS Sport" }] }),
  component: MyBookings,
});

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
];

function MyBookings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const cancelFn = useServerFn(cancelBooking);
  const [tab, setTab] = useState("upcoming");
  const [rescheduling, setRescheduling] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["bookings", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const page = await base44.entities.Booking.filter(
        { user_id: user.id },
        { sort: "-date", limit: 100 },
      );
      return page?.items ?? [];
    },
  });

  const grouped = useMemo(() => {
    const sorted = [...data].sort((a, b) =>
      a.date === b.date ? a.start_min - b.start_min : a.date < b.date ? 1 : -1,
    );
    return {
      upcoming: sorted
        .filter((booking) => ["pending","confirmed"].includes(booking.status) && !hasEnded(booking))
        .reverse(),
      past: sorted.filter((booking) => ["pending","confirmed"].includes(booking.status) && hasEnded(booking)),
      cancelled: sorted.filter((booking) => booking.status === "cancelled"),
    };
  }, [data]);

  const cancelMutation = useMutation({
    mutationFn: (booking) => cancelFn({ data: { bookingId: booking.id } }),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
      toast.success(`Booking ${result.booking_code} cancelled`);
    },
    onError: (error) => toast.error(error?.message || "We couldn't cancel that booking."),
  });

  const list = grouped[tab] ?? [];

  return (
    <StudentLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Your sessions</p>
        <h1 className="mt-2 font-heading text-[2rem] font-extrabold tracking-[-0.03em] sm:text-[2.4rem]">My bookings</h1>
        <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-muted-foreground">
          Every reservation you hold, with the booking ID the venue staff checks at the counter.
        </p>

        <div className="mt-6 flex gap-1.5">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "rounded-full border px-4 py-2 text-[13px] font-semibold transition",
                tab === item.key
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground",
              )}
            >
              {item.label}
              <span className="ml-1.5 opacity-60">{grouped[item.key]?.length ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          {isLoading ? (
            <div className="grid place-items-center rounded-[1.15rem] border border-border bg-card py-16">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : list.length === 0 ? (
            <div className="rounded-[1.15rem] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
              <CalendarDays className="mx-auto h-6 w-6 text-muted-foreground" />
              <p className="mt-3 font-heading text-base font-bold">
                {tab === "upcoming" ? "No sessions booked yet" : `Nothing ${tab} yet`}
              </p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
                {tab === "upcoming"
                  ? "Pick a facility and grab a slot — it takes less than a minute."
                  : "Bookings you complete will show up here."}
              </p>
              {tab === "upcoming" && (
                <Button asChild className="mt-5 h-10 rounded-full px-5">
                  <a href="/">Browse facilities</a>
                </Button>
              )}
            </div>
          ) : (
            list.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onReschedule={setRescheduling}
                onCancel={setCancelling}
              />
            ))
          )}
        </div>
      </div>

      <RescheduleDialog
        booking={rescheduling}
        open={!!rescheduling}
        onOpenChange={(open) => !open && setRescheduling(null)}
        onDone={(result) => toast.success(`Moved to ${result.date} · ${result.start_time}`)}
      />

      <AlertDialog open={!!cancelling} onOpenChange={(open) => !open && setCancelling(null)}>
        <AlertDialogContent className="rounded-[1.25rem]">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelling
                ? `${cancelling.facility_name} · ${cancelling.date} · ${cancelling.start_time}–${cancelling.end_time}. The slot goes back to other Binusians straight away.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep booking</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => cancelling && cancelMutation.mutate(cancelling)}
            >
              Cancel booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </StudentLayout>
  );
}
