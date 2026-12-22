import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck2 } from "lucide-react";
import StudentLayout from "@/components/layout/StudentLayout";
import BookingWizard from "@/components/booking/BookingWizard";

export default function HomeView() {
  return (
    <StudentLayout>
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              BINUS Sport Center
            </p>
            <h1 className="mt-3 font-heading text-[2rem] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[2.5rem]">
              Book a facility
            </h1>
            <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
              Choose a facility, pick your date and time, then confirm your details — instant confirmation with a
              booking ID.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold text-muted-foreground">
              <CalendarCheck2 className="h-3.5 w-3.5" /> Instant confirmation
            </span>
            <Link
              to="/bookings"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition hover:brightness-110"
            >
              My bookings <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-6">
          <BookingWizard />
        </div>
      </div>
    </StudentLayout>
  );
}