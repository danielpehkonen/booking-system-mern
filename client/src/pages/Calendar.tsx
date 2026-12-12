import {useEffect, useState} from 'react'
import {Link, useParams} from 'react-router'
import { useAuth } from '../context/AuthContext'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import themePlugin from '@fullcalendar/react/themes/monarch'

// stylesheets
import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/monarch/theme.css'
import '@fullcalendar/react/themes/monarch/palettes/purple.css'

interface ICalendarDetais {
    name: string,
    description?: string
    timeZone: string
}

type CalendarResult = {id: string, calendar: ICalendarDetais} | {id: string, error:string}

const calendarPlugins = [themePlugin, timeGridPlugin, dayGridPlugin]

function Calendar() {
    const {id} = useParams()
    const {token, logout} = useAuth()
    const [result, setResult] = useState<CalendarResult | null>(null)

    useEffect(() => {
        if(!id || !token) return

        const controller = new AbortController()

        const fetchCalendar = async () => {
            try {
                const response = await fetch(`/api/booking-systems/${encodeURIComponent(id)}`, {
                headers: {Authorization: `Bearer ${token}`},
                signal: controller.signal
            })

            if (controller.signal.aborted) return

            if (response.status === 401) {
                logout()
                return
            }

            if(!response.ok) {
                setResult({
                    id,
                    error: response.status === 404 ? 'Calendar not found.' : 'Could not load calendar.'
                })
                return
            }

            const calendar: ICalendarDetais = await response.json()

            if(!controller.signal.aborted) {
                setResult({id, calendar})
            }
            } catch {
                if(!controller.signal.aborted) {
                    setResult({id, error: 'Could not load calendar.'})
                }
            }

            
        }

        void fetchCalendar()

        return () => controller.abort()
    }, [id, token, logout])

    // Only display the response that belongs to the current URL
    const current = result?.id === id? result : null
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

                <FullCalendar 
                    plugins={calendarPlugins}
                    initialView='timeGridWeek'
                    firstDay={1}
                    timeZone={current.calendar.timeZone}
                    allDaySlot={false}
                    slotHeaderFormat={{hour: '2-digit', minute: '2-digit', hour12: false}}
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'timeGridWeek,dayGridMonth'
                    }}
                    height={700}
                />
            </>
        )}
    </div>
  )
}

export default Calendar