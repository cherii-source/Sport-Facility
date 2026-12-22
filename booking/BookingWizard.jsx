import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, UserRound } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { createBooking, getAvailability, getTodayOverview } from "@/lib/server-fns";
import { todayKey } from "@/lib/slots";
import StepBar from "@/components/booking/StepBar";
import FacilityPicker from "@/components/booking/FacilityPicker";
import SchedulePicker from "@/components/booking/SchedulePicker";
import BorrowerForm from "@/components/booking/BorrowerForm";
import BookingSummary from "@/components/booking/BookingSummary";
import BookingConfirmed from "@/components/booking/BookingConfirmed";
import WelcomeNote from "@/components/booking/WelcomeNote";

export default function BookingWizard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const availabilityFn = useServerFn(getAvailability);
  const overviewFn = useServerFn(getTodayOverview);
  const createBookingFn = useServerFn(createBooking);

  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);
  const [facilityId, setFacilityId] = useState("");
  const [date, setDate] = useState(todayKey());
  const [slot, setSlot] = useState(null);
  const [duration, setDuration] = useState(60);
  const [purpose, setPurpose] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const today = todayKey();

  const facilitiesQuery = useQuery({
    queryKey: ["facilities"],
    queryFn: () => base44.entities.Facility.list(),
  });

  const overviewQuery = useQuery({
    queryKey: ["overview", today],
    queryFn: () => overviewFn({ data: { date: today } }),
  });

  const availabilityQuery = useQuery({
    queryKey: ["availability", facilityId, date],
    queryFn: () => availabilityFn({ data: { facilityId, date } }),
    enabled: Boolean(facilityId),
  });

  const facilities = useMemo(
    () => (facilitiesQuery.data ?? []).slice().sort((a, b) => a.name.localeCompare(b.name)),
    [facilitiesQuery.data],
  );
  const facility = useMemo(
    () => facilities.find((item) => item.id === facilityId) ?? availabilityQuery.data?.facility ?? null,
    [facilities, facilityId, availabilityQuery.data],
  );
  const freeMap = useMemo(
    () => new Map((overviewQuery.data ?? []).map((row) => [row.facility_id, row.free])),
    [overviewQuery.data],
  );

  const stepMinutes = Number(facility?.slot_minutes) || 60;

  const goTo = (next) => {
    setStep(next);
    setMaxStep((current) => Math.max(current, next));
  };

  const chooseFacility = (picked) => {
    setFacilityId(picked.id);
    setSlot(null);
    setDuration(Number(picked.slot_minutes) || 60);
    setError("");
    goTo(2);
  };

  const chooseDate = (next) => {
    setDate(next);
    setSlot(null);
  };

  const chooseSlot = (picked) => {
    setSlot(picked);
    setDuration(stepMinutes);
  };

  const reset = () => {
    setStep(1);
    setMaxStep(1);
    setFacilityId("");
    setSlot(null);
    setDuration(60);
    setPurpose("");
    setResult(null);
    setError("");
  };

  const mutation = useMutation({
    mutationFn: () =>
      createBookingFn({
        data: {
          facilityId,
          date,
          startMin: slot.start_min,
          durationMin: duration,
          purpose: purpose.trim(),
        },
      }),
    onSuccess: (data) => {
      setResult(data);
      goTo(4);
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (err) => setError(err?.message || "We couldn't save that booking. Please try again."),
  });

  return (
    <div>
      <WelcomeNote />

      {user && !user.binusian_id && (
        <Link
          to="/account"
          className="mb-4 flex flex-wrap items-center gap-3 rounded-[1.1rem] border border-primary/25 bg-primary/[0.04] px-4 py-3 transition hover:border-primary/40"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">
            <UserRound className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-bold">Add your Binusian ID</span>
            <span className="block text-[12.5px] text-muted-foreground">
              It's printed on every booking and checked at the venue counter.
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-primary">
            Complete profile <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}

      {result ? (
        <BookingConfirmed result={result} onBookAnother={reset} />
      ) : (
        <>
          <StepBar step={step} maxStep={maxStep} onJump={setStep} />

          <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_320px] md:items-start">
            <div className="min-w-0 rounded-[1.3rem] border border-border/80 bg-card p-4 sm:p-5">
              {step === 1 && (
                <FacilityPicker
                  facilities={facilities}
                  freeMap={freeMap}
                  selectedId={facilityId}
                  onSelect={chooseFacility}
                  loading={facilitiesQuery.isLoading}
                />
              )}

              {step === 2 && (
                <SchedulePicker
                  facility={facility}
                  date={date}
                  onDateChange={chooseDate}
                  slots={availabilityQuery.data?.slots ?? []}
                  loading={availabilityQuery.isLoading}
                  isFetching={availabilityQuery.isFetching}
                  slot={slot}
                  duration={duration}
                  onSlotChange={chooseSlot}
                  onDurationChange={setDuration}
                  onBack={() => setStep(1)}
                  onContinue={() => goTo(3)}
                />
              )}

              {step === 3 && (
                <BorrowerForm
                  user={user}
                  facility={facility}
                  date={date}
                  slot={slot}
                  duration={duration}
                  purpose={purpose}
                  onPurposeChange={setPurpose}
                  onSubmit={() => {
                    setError("");
                    mutation.mutate();
                  }}
                  pending={mutation.isPending}
                  error={error}
                  onBack={() => setStep(2)}
                />
              )}
            </div>

            <BookingSummary
              facility={facility}
              date={date}
              slot={slot}
              duration={duration}
              user={user}
              onEdit={reset}
              className="md:sticky md:top-20"
            />
          </div>
        </>
      )}
    </div>
  );
}