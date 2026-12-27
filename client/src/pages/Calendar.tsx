import { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router'
import { useAuth } from '../context/AuthContext'
import WeeklyHoursDialog, { type WeeklySchedule } from '../components/WeeklyHoursDialog'
import BookingDetailsDialog from '../components/BookingDetailsDialog'
import FullCalendar,  { type CalendarRef} from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import themePlugin from '@fullcalendar/react/themes/monarch'

import { Copy, Check } from 'lucide-react'


interface ICalendarDetais extends WeeklySchedule {
    name: string,
    description?: string
    timeZone: string
}

export interface IBooking {
    _id: string,
    customerName: string,
    customerEmail: string,
    startTime: string,
    endTime: string,
    status: 'confirmed' | 'cancelled'
}



type CalendarResult = { id: string, calendar: ICalendarDetais } | { id: string, error: string }

const calendarPlugins = [themePlugin, timeGridPlugin, dayGridPlugin]

function Calendar() {
    const { id } = useParams()
    const { token, logout } = useAuth()
    const [result, setResult] = useState<CalendarResult | null>(null)

    const [copied, setCopied] = useState(false)
    const [copyError, setCopyError] = useState('')

    const [selectedBooking, setSelectedBooking] = useState<IBooking | null>(null)
    const calendarRef = useRef<CalendarRef>(null)

    useEffect(() => {
        if (!id || !token) return

        const controller = new AbortController()

        const fetchCalendar = async () => {
            try {
                const response = await fetch(`/api/booking-systems/${encodeURIComponent(id)}`, {
                    headers: { Authorization: `Bearer ${token}` },
                    signal: controller.signal
                })

                if (controller.signal.aborted) return

                if (response.status === 401) {
                    logout()
                    return
                }

                if (!response.ok) {
                    setResult({
                        id,
                        error: response.status === 404 ? 'Calendar not found.' : 'Could not load calendar.'
                    })
                    return
                }

                const calendar: ICalendarDetais = await response.json()

                if (!controller.signal.aborted) {
                    setResult({ id, calendar })
                }
            } catch {
                if (!controller.signal.aborted) {
                    setResult({ id, error: 'Could not load calendar.' })
                }
            }


        }

        void fetchCalendar()

        return () => controller.abort()
    }, [id, token, logout])

    const copyBookingLink = async () => {
        if (!id) return
        setCopyError('')

        try {
            // Generate public booking link using the current domain
            const bookingLink = `${window.location.origin}/book/${encodeURIComponent(id)}`

            // Copy URL to user's clipboard
            await navigator.clipboard.writeText(bookingLink)

            setCopied(true)
        } catch (error) {
            console.error(error)
            setCopyError('Could not copy booking link')
        }
    }

    // Reset the copy confirmation after two seconds
    useEffect(() => {
        if (!copied) return

        const timeout = setTimeout(() => {
            setCopied(false)
        }, 2000)

        return () => clearTimeout(timeout)
    }, [copied])

    // Only display the response that belongs to the current URL
    const current = result?.id === id ? result : null

    const fetchBookings = async (info: {
        startStr: string,
        endStr: string
    }) => {
        if (!id || !token) return []

        const params = new URLSearchParams({
            start: info.startStr,
            end: info.endStr
        })

        const response = await fetch(`/api/booking-systems/${encodeURIComponent(id)}/bookings?${params}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

        if (response.status === 401) {
            logout()
            return []
        }

        if (!response.ok) {
            throw new Error('Could not load bookings')
        }

        const bookings: IBooking[] = await response.json()

        // Convert database bookings into FullCalendar events
        return bookings.map((booking) => ({
            id: booking._id,
            title: booking.customerName,
            start: booking.startTime,
            end: booking.endTime,
            color: '#2563eb',
            contrastColor: '#ffffff',
            extendedProps: {
                booking
            }
        }))
    }
    

    return (
            <div className='mx-auto max-w-6xl space-y-6 px-4 py-8'>
                {!current && <p role='status'>Loading calendar...</p>}

                {current && 'error' in current && (
                    <p className='text-red-600'>{current.error}</p>
                )}

                {current && 'calendar' in current && (
                    <>
                        <div>
                            <h1 className='text-2xl font-bold'>{current.calendar.name}</h1>
                            {current.calendar.description && (
                                <p className='mt-1 text-slate-600'>{current.calendar.description}</p>
                            )}
                        </div>

                        <div className='flex items-center justify-between gap-3'>
                            {token && (
                                <WeeklyHoursDialog
                                    key={current.id}
                                    calendarId={current.id}
                                    token={token}
                                    schedule={{
                                        slotMinutes: current.calendar.slotMinutes ?? 30,
                                        bookingWindowDays: current.calendar.bookingWindowDays ?? 30,
                                        minimumNoticeHours: current.calendar.minimumNoticeHours ?? 1,
                                        weeklyAvailability: current.calendar.weeklyAvailability ?? []
                                    }}
                                    onUnauthorized={logout}
                                    onSaved={(saved) => {
                                        setResult((previous) => {
                                            if (!previous || previous.id !== current.id || !('calendar' in previous)) {
                                                return previous
                                            }

                                            return {
                                                id: previous.id,
                                                calendar: { ...previous.calendar, ...saved }
                                            }
                                        })
                                    }}
                                />
                            )}

                            {/* Copy public booking link*/}
                            <button
                                type='button'
                                onClick={copyBookingLink}
                                className='flex items-center gap-2 rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700'
                            >
                                {copied ? (
                                    <>
                                        <Check size={18} />
                                        Link copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy size={18} />
                                        Copy booking link
                                    </>
                                )}
                            </button>

                        </div>

                        {copyError && (
                            <p role='alert' className='text-sm text-red-600'>
                                {copyError}
                            </p>
                        )}

                        <FullCalendar
                            plugins={calendarPlugins}
                            ref={calendarRef}
                            initialView='timeGridWeek'
                            firstDay={1}
                            timeZone={current.calendar.timeZone}
                            allDaySlot={false}
                            // Match calendar grid interval with appointment duration
                            slotDuration={{ minutes: current.calendar.slotMinutes ?? 30 }}

                            eventClick={(info) => {
                                const booking = info.event.extendedProps.booking

                                if(booking) {
                                    setSelectedBooking(booking)
                                }
                            }}
                            
                            // Display recurring business hours
                            eventSources={[
                                {
                                    // Display recurring business hours
                                    events: (current.calendar.weeklyAvailability ?? []).map((range) => ({
                                    daysOfWeek: [range.dayOfWeek],
                                    startTime: range.startTime,
                                    endTime: range.endTime,
                                    display: 'background' as const,
                                    color: '#16a34a'
                                    })
                                    )
                                },
                                {
                                    // Confirmed customer bookings
                                    events: fetchBookings
                                }
                            ]}

                            eventSourceFailure={(error) => {
                                console.error('Could not load bookings', error)
                            }}
                            
                            slotHeaderFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
                            headerToolbar={{
                                left: 'prev,next today',
                                center: 'title',
                                right: 'timeGridWeek,dayGridMonth'
                            }}
                            height={700}
                        />

                        {selectedBooking && token && id && (
                            <BookingDetailsDialog
                                booking={selectedBooking}
                                calendarId={id}
                                timeZone={current.calendar.timeZone}
                                token={token}
                                onUnauthorized={logout}
                                onClose={() => {
                                    setSelectedBooking(null)
                                }}
                                onCancelled={() => {
                                    setSelectedBooking(null)
                                    calendarRef.current?.getApi().refetchEvents()
                                }}
                            />
                        )}
                    </>
                )}
            </div>
        )
    }

    export default Calendar