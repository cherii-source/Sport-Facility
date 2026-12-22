import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import {
  BOOKING_BUFFER_MIN,
  MAX_AHEAD_DAYS,
  addDays,
  buildSlots,
  formatTime,
  jakartaNow,
  parseTime,
} from "@/lib/slots";

const MAX_PER_DAY = 2;
const MAX_UPCOMING = 5;

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

function reject(message) {
  throw new Error(message);
}

async function confirmedOn(sr, facilityId, day) {
  const page = await sr.entities.Booking.filter(
    { facility_id: facilityId, date: day, status: "confirmed" },
    { limit: 200 },
  );
  return page?.items ?? [];
}

async function nextBookingCode(sr, day) {
  const stamp = day.slice(2).replace(/-/g, "");
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = `BK-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const taken = await sr.entities.Booking.filter({ booking_code: code }, { limit: 1 });
    if (!(taken?.items ?? []).length) return code;
  }
  return `BK-${stamp}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

// Checks shared by a new booking and a reschedule.
function validateWindow(facility, day, startMin, durationMin, now) {
  const open = parseTime(facility.open_time || "07:00");
  const close = parseTime(facility.close_time || "21:00");
  const step = Number(facility.slot_minutes) || 60;
  const endMin = startMin + durationMin;

  if (startMin < open || endMin > close) reject("That time is outside the facility's opening hours.");
  if ((startMin - open) % step !== 0 || durationMin % step !== 0) reject("Pick a slot from the timetable.");

  if (day < now.dateKey) reject("That date has already passed.");
  if (day > addDays(now.dateKey, MAX_AHEAD_DAYS)) reject(`Bookings open ${MAX_AHEAD_DAYS} days ahead.`);
  if (day === now.dateKey && startMin < now.minutes + BOOKING_BUFFER_MIN) {
    reject("That slot has already started. Pick a later one.");
  }

  return endMin;
}

export const getAvailability = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ facilityId: z.string().min(1), date: dateKey }))
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const facility = await sr.entities.Facility.get(data.facilityId);
    if (!facility) reject("That facility no longer exists.");

    const bookings = await confirmedOn(sr, facility.id, data.date);
    const slots = buildSlots({ facility, bookings, dateKey: data.date, now: jakartaNow(), viewerId: context.user.id });
    return { facility, slots };
  });

export const getTodayOverview = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ date: dateKey }))
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const facilities = await sr.entities.Facility.list();
    const page = await sr.entities.Booking.filter({ date: data.date, status: "confirmed" }, { limit: 500 });
    const bookings = page?.items ?? [];
    const now = jakartaNow();

    return facilities.map((facility) => {
      const mine = bookings.filter((booking) => booking.facility_id === facility.id);
      const slots = buildSlots({ facility, bookings: mine, dateKey: data.date, now });
      return {
        facility_id: facility.id,
        free: slots.filter((slot) => slot.status === "available").length,
        total: slots.length,
      };
    });
  });

export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      facilityId: z.string().min(1),
      date: dateKey,
      startMin: z.number().int().min(0).max(1440),
      durationMin: z.number().int().min(30).max(240),
      purpose: z.string().max(240).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const user = context.user;
    const now = jakartaNow();

    const facility = await sr.entities.Facility.get(data.facilityId);
    if (!facility) reject("That facility no longer exists.");
    if (facility.status !== "available") reject(`${facility.name} is not open for booking right now.`);

    const endMin = validateWindow(facility, data.date, data.startMin, data.durationMin, now);

    const sameDay = await confirmedOn(sr, facility.id, data.date);
    const clash = sameDay.find((booking) => booking.start_min < endMin && booking.end_min > data.startMin);
    if (clash) reject("Someone just took that slot. Please choose another time.");

    const myDay = await sr.entities.Booking.filter(
      { user_id: user.id, date: data.date, status: "confirmed" },
      { limit: 20 },
    );
    if ((myDay?.items ?? []).length >= MAX_PER_DAY) {
      reject(`You already hold ${MAX_PER_DAY} bookings on that day. Cancel one before booking again.`);
    }

    const upcoming = await sr.entities.Booking.filter(
      { user_id: user.id, status: "confirmed", date: { $gte: now.dateKey } },
      { limit: 50 },
    );
    if ((upcoming?.items ?? []).length >= MAX_UPCOMING) {
      reject(`You can hold ${MAX_UPCOMING} upcoming bookings at a time. Cancel one first.`);
    }

    const booking_code = await nextBookingCode(sr, data.date);
    const record = await sr.entities.Booking.create({
      booking_code,
      facility_id: facility.id,
      facility_name: facility.name,
      sport_type: facility.sport_type,
      user_id: user.id,
      user_name: user.full_name || "",
      user_email: user.email || "",
      binusian_id: user.binusian_id || "",
      member_type: user.member_type || "student",
      date: data.date,
      start_min: data.startMin,
      end_min: endMin,
      start_time: formatTime(data.startMin),
      end_time: formatTime(endMin),
      duration_min: data.durationMin,
      purpose: data.purpose || "",
      status: "confirmed",
    });

    return {
      id: record.id,
      booking_code: record.booking_code,
      facility_name: record.facility_name,
      date: record.date,
      start_time: record.start_time,
      end_time: record.end_time,
    };
  });

export const rescheduleBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      bookingId: z.string().min(1),
      date: dateKey,
      startMin: z.number().int().min(0).max(1440),
    }),
  )
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const user = context.user;
    const now = jakartaNow();

    const booking = await sr.entities.Booking.get(data.bookingId);
    if (!booking) reject("That booking no longer exists.");
    if (booking.user_id !== user.id && user.role !== "admin") reject("You can only change your own bookings.");
    if (booking.status !== "confirmed") reject("Only a confirmed booking can be rescheduled.");

    const facility = await sr.entities.Facility.get(booking.facility_id);
    if (!facility) reject("That facility no longer exists.");
    if (facility.status !== "available") reject(`${facility.name} is not open for booking right now.`);

    const duration = booking.duration_min || booking.end_min - booking.start_min;
    const endMin = validateWindow(facility, data.date, data.startMin, duration, now);

    const sameDay = await confirmedOn(sr, facility.id, data.date);
    const clash = sameDay.find(
      (other) => other.id !== booking.id && other.start_min < endMin && other.end_min > data.startMin,
    );
    if (clash) reject("That slot was just taken. Please choose another time.");

    await sr.entities.Booking.update(booking.id, {
      date: data.date,
      start_min: data.startMin,
      end_min: endMin,
      start_time: formatTime(data.startMin),
      end_time: formatTime(endMin),
    });

    return {
      id: booking.id,
      booking_code: booking.booking_code,
      date: data.date,
      start_time: formatTime(data.startMin),
      end_time: formatTime(endMin),
    };
  });

export const cancelBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ bookingId: z.string().min(1), reason: z.string().max(240).optional().default("") }))
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const user = context.user;
    const isAdmin = user.role === "admin";

    const booking = await sr.entities.Booking.get(data.bookingId);
    if (!booking) reject("That booking no longer exists.");
    if (booking.user_id !== user.id && !isAdmin) reject("You can only cancel your own bookings.");
    if (booking.status === "cancelled") reject("That booking is already cancelled.");

    const now = jakartaNow();
    const started = booking.date < now.dateKey || (booking.date === now.dateKey && booking.start_min <= now.minutes);
    if (started && !isAdmin) reject("That session has already started and can no longer be cancelled.");

    await sr.entities.Booking.update(booking.id, {
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      cancelled_by: isAdmin ? "admin" : "student",
      notes: data.reason || booking.notes || "",
    });

    return { id: booking.id, booking_code: booking.booking_code };
  });