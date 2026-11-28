import { addMinutes, format, isAfter, isBefore, isEqual, parse } from 'date-fns'
import type { BlockedDate, BookedSlot, BusinessHour, Service, TrainerSettings } from '../types/database'
import { fromDateAndTime, toDateString, toTimeString } from './format'

export interface TimeSlot {
  start: Date
  end: Date
  label: string
}

interface BuildSlotsArgs {
  date: Date
  service: Service
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  // Busy times from get_booked_slots (pending and confirmed only).
  appointments: BookedSlot[]
  settings: TrainerSettings | null
  now?: Date
}

const DEFAULT_INTERVAL = 30
const DEFAULT_NOTICE_HOURS = 4

export function buildAvailableSlots({
  date,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
  now = new Date(),
}: BuildSlotsArgs): TimeSlot[] {
  if (!service || !date) return []

  const dateStr = toDateString(date)

  // Check blocked dates
  if (blockedDates.some((b) => b.blocked_date === dateStr)) return []

  // Find business hours for this weekday
  const weekday = date.getDay()
  const hours = businessHours.find((h) => h.weekday === weekday)
  if (!hours || !hours.is_open) return []

  const interval = settings?.slot_interval_minutes ?? DEFAULT_INTERVAL
  const noticeHours = settings?.booking_notice_hours ?? DEFAULT_NOTICE_HOURS
  const earliestAllowed = addMinutes(now, noticeHours * 60)

  const dayStart = parse(`${dateStr} ${hours.start_time}`, 'yyyy-MM-dd HH:mm:ss', new Date())
  const dayEnd = parse(`${dateStr} ${hours.end_time}`, 'yyyy-MM-dd HH:mm:ss', new Date())

  if (!dayStart || !dayEnd || isAfter(dayStart, dayEnd)) return []

  // get_booked_slots never returns cancelled rows.
  const dayAppointments = appointments.filter((a) => a.appointment_date === dateStr)

  const slots: TimeSlot[] = []
  let cursor = dayStart

  while (true) {
    const slotEnd = addMinutes(cursor, service.duration_minutes)
    if (isAfter(slotEnd, dayEnd)) break

    // Notice rule
    if (isBefore(cursor, earliestAllowed)) {
      cursor = addMinutes(cursor, interval)
      continue
    }

    const overlaps = dayAppointments.some((appt) => {
      const apptStart = fromDateAndTime(appt.appointment_date, appt.start_time)
      const apptEnd = fromDateAndTime(appt.appointment_date, appt.end_time)
      // new_start < existing_end AND new_end > existing_start
      return isBefore(cursor, apptEnd) && isAfter(slotEnd, apptStart)
    })

    if (!overlaps) {
      slots.push({
        start: cursor,
        end: slotEnd,
        label: format(cursor, 'h:mm a'),
      })
    }

    cursor = addMinutes(cursor, interval)
    if (isEqual(cursor, dayEnd) || isAfter(cursor, dayEnd)) break
  }

  return slots
}

export interface BookingPayload {
  full_name: string
  email: string
  phone: string
  service_id: string
  appointment_date: string
  start_time: string
  end_time: string
  status: 'pending'
  notes: string | null
}

export function buildBookingPayload(opts: {
  fullName: string
  email: string
  phone: string
  notes: string | null
  service: Service
  slot: TimeSlot
}): BookingPayload {
  return {
    full_name: opts.fullName.trim(),
    email: opts.email.trim().toLowerCase(),
    phone: opts.phone.trim(),
    service_id: opts.service.id,
    appointment_date: toDateString(opts.slot.start),
    start_time: toTimeString(opts.slot.start),
    end_time: toTimeString(opts.slot.end),
    status: 'pending',
    notes: opts.notes?.trim() ? opts.notes.trim() : null,
  }
}
