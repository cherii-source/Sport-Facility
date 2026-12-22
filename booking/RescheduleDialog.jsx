import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import DateStrip from "@/components/booking/DateStrip";
import SlotGrid from "@/components/booking/SlotGrid";
import { getAvailability, rescheduleBooking } from "@/lib/server-fns";
import { longDate, todayKey } from "@/lib/slots";

export default function RescheduleDialog({ booking, open, onOpenChange, onDone }) {
  const queryClient = useQueryClient();
  const getAvailabilityFn = useServerFn(getAvailability);
  const rescheduleFn = useServerFn(rescheduleBooking);
  const [date, setDate] = useState(todayKey());
  const [slot, setSlot] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setDate(booking && booking.date >= todayKey() ? booking.date : todayKey());
      setSlot(null);
      setError("");
    }
  }, [open, booking]);

  const { data, isLoading } = useQuery({
    queryKey: ["availability", booking?.facility_id, date],
    queryFn: () => getAvailabilityFn({ data: { facilityId: booking.facility_id, date } }),
    enabled: open && !!booking?.facility_id,
  });

  const mutation = useMutation({
    mutationFn: () => rescheduleFn({ data: { bookingId: booking.id, date, startMin: slot.start_min } }),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      onDone?.(result);
      onOpenChange(false);
    },
    onError: (err) => setError(err?.message || "We couldn't move that booking. Please try again."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-[1.25rem] p-0">
        <div className="p-6">
          <DialogHeader className="space-y-1 text-left">
            <DialogTitle className="font-heading text-xl font-extrabold tracking-[-0.02em]">Move your booking</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {booking?.facility_name} · currently {booking ? `${longDate(booking.date)}, ${booking.start_time}` : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 space-y-4">
            <DateStrip value={date} onChange={(next) => { setDate(next); setSlot(null); }} />
            <div className="max-h-[38vh] overflow-y-auto pr-0.5">
              <SlotGrid slots={data?.slots ?? []} loading={isLoading} columns={2} onSelect={setSlot} />
            </div>

            {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">{error}</p>}

            <Button
              className="h-11 w-full"
              disabled={!slot || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {slot ? `Move to ${slot.start_time}` : "Pick a new slot"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}