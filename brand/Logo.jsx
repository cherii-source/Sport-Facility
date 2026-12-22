export default function Logo({ compact = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[0.7rem] bg-primary text-primary-foreground shadow-[0_6px_18px_-8px_rgba(200,16,46,0.9)]">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7.5h16M4 16.5h16M9.5 7.5v9M14.5 7.5v9" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-heading text-[15px] font-extrabold tracking-[-0.02em] text-foreground">BINUS Sport</span>
          <span className="mt-1 block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Facility Reservation
          </span>
        </span>
      )}
    </span>
  );
}