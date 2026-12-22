// Shared date + slot maths for the reservation timetable.
// Every date key is "YYYY-MM-DD" in Jakarta time (UTC+7, no daylight saving).

export const JAKARTA_OFFSET_MIN = 420;
export const MAX_AHEAD_DAYS = 30;
export const BOOKING_BUFFER_MIN = 15;

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const pad = (value) => String(value).padStart(2, "0");

export function toDateKey(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function jakartaNow() {
  const shifted = new Date(Date.now() + JAKARTA_OFFSET_MIN * 60000);
  return { dateKey: toDateKey(shifted), minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() };
}

export function todayKey() {
  return jakartaNow().dateKey;
}

export function addDays(dateKey, days) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return toDateKey(new Date(Date.UTC(year, month - 1, day + days)));
}

export function dateParts(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    year,
    month,
    day,
    weekday: WEEKDAYS[date.getUTCDay()],
    monthShort: MONTHS[month - 1],
    monthLong: MONTHS_LONG[month - 1],
  };
}

export function longDate(dateKey) {
  const parts = dateParts(dateKey);
  return `${parts.weekday}, ${parts.day} ${parts.monthShort} ${parts.year}`;
}

export function monthKeyOf(dateKey) {
  return String(dateKey).slice(0, 7);
}

export function currentMonthKey() {
  return monthKeyOf(todayKey());
}

export function monthRange(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { start: `${monthKey}-01`, end: `${monthKey}-${pad(days)}`, days };
}

export function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return `${MONTHS_LONG[month - 1]} ${year}`;
}

export function parseTime(value) {
  const [hours, minutes] = String(value || "00:00").split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function formatTime(minutes) {
  const hours = Math.floor(minutes / 60) % 24;
  return `${pad(hours)}:${pad(minutes % 60)}`;
}

export function hasEnded({ date, end_min }) {
  const now = jakartaNow();
  return date < now.dateKey || (date === now.dateKey && end_min <= now.minutes);
}

/**
 * Turns a facility's opening hours plus the confirmed bookings of one day
 * into the slot list the timetable renders.
 */
export function buildSlots({ facility, bookings = [], dateKey, now = jakartaNow(), viewerId }) {
  const open = parseTime(facility.open_time || "07:00");
  const close = parseTime(facility.close_time || "21:00");
  const step = Number(facility.slot_minutes) || 60;
  const closed = facility.status && facility.status !== "available";
  const slots = [];

  for (let start = open; start + step <= close; start += step) {
    const end = start + step;
    const taken = bookings.find((booking) => booking.start_min < end && booking.end_min > start);
    const tooLate = dateKey < now.dateKey || (dateKey === now.dateKey && start < now.minutes + BOOKING_BUFFER_MIN);

    let status = "available";
    if (closed) status = "closed";
    else if (taken) status = "booked";
    else if (tooLate) status = "past";

    slots.push({
      start_min: start,
      end_min: end,
      start_time: formatTime(start),
      end_time: formatTime(end),
      status,
      mine: taken && viewerId ? taken.user_id === viewerId : false,
    });
  }

  return slots;
}

export function freeSlotCount(slots) {
  return slots.filter((slot) => slot.status === "available").length;
}