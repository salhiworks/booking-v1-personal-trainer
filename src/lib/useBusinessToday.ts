import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { businessToday, dateKey, resolveTimeZone } from './businessTime'

/**
 * Today's date key (YYYY-MM-DD) on the business's clock, for admin "today" and
 * "upcoming" filters. Uses the device date only while the settings load or when
 * they cannot be read or hold an invalid time zone.
 */
export function useBusinessToday(): string {
  const [timeZone, setTimeZone] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    supabase
      .from('trainer_settings')
      .select('*')
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (mounted && !error) setTimeZone(resolveTimeZone(data as { time_zone?: string } | null))
      })
    return () => {
      mounted = false
    }
  }, [])

  return dateKey(timeZone ? businessToday(timeZone) : new Date())
}
