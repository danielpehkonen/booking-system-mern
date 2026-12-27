import {useRef, useState} from 'react'

type TimeRange = {
    dayOfWeek: number,
    startTime: string,
    endTime: string
}

export type WeeklySchedule = {
    slotMinutes: number,
    bookingWindowDays: number,
    minimumNoticeHours: number,
    weeklyAvailability: TimeRange[]
}

type DraftRow = TimeRange & {rowId: string}

type Props = {
    calendarId: string,
    token: string,
    schedule: WeeklySchedule,
    onSaved: (saved: WeeklySchedule) => void
    onUnauthorized: () => void
}

const weekdays = [
    {value: 1, label: 'Monday'},
    {value: 2, label: 'Tuesday'},
    {value: 3, label: 'Wednesday'},
    {value: 4, label: 'Thursday'},
    {value: 5, label: 'Friday'},
    {value: 6, label: 'Saturday'},
    {value: 0, label: 'Sunday'}

]

function WeeklyHoursDialog({calendarId, token, schedule, onSaved, onUnauthorized}: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const [rows, setRows] = useState<DraftRow[]>([])
    const [slotMinutes, setSlotMinutes] = useState(30)
    const [bookingWindowDays, setBookingWindowDays] = useState(30)
    const [minimumNoticeHours, setMinimumNoticeHours] = useState(1)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')

    const openDialog = () => {
        setRows(schedule.weeklyAvailability.map((range) => ({
            ...range,
            rowId: crypto.randomUUID(),
        })))
        setBookingWindowDays(schedule.bookingWindowDays ?? 30)
        setSlotMinutes(schedule.slotMinutes)
        setMinimumNoticeHours(schedule.minimumNoticeHours)

        setError('')
        dialogRef.current?.showModal()
    }

    const addRange = () => {
        const row: DraftRow = {
            rowId: crypto.randomUUID(),
            dayOfWeek: 1,
            startTime: '09:00',
            endTime: '17:00',
        }
        setRows((current) => [...current, row])
    }

    const updateRow = (rowId: string, changes: Partial<TimeRange>) => {
        setRows((current) => current.map((row) => row.rowId === rowId ? {...row, ...changes} : row))
    }

    const saveHours = async () => {
        if (isSaving) return

        setIsSaving(true)
        setError('')

        try {
            const weeklyAvailability = rows.map(({dayOfWeek, startTime, endTime}) => ({
                dayOfWeek, startTime, endTime
            }))

            const response = await fetch(`/api/booking-systems/${encodeURIComponent(calendarId)}/availability`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization:`Bearer ${token}`,
                },
                body: JSON.stringify({slotMinutes, bookingWindowDays, weeklyAvailability, minimumNoticeHours}),
            })

            if (response.status === 401) {
                onUnauthorized()
                return
            }

            if (!response.ok) {
                const data = await response.json().catch(() => null)
                setError(data?.message ?? 'Could not save weekly hours.')
                return
            }

            const saved: WeeklySchedule = await response.json()
            onSaved(saved)
            dialogRef.current?.close()
        } catch {
            setError('Could not save weekly hours. Please try again.')
        } finally {
            setIsSaving(false)
        }
    }
  return (
    <>
        <button
            type='button'
            onClick={openDialog}
            className='rounded border border-slate-300 px-4 py-2 hover:bg-slate-100'
        >
            Edit weekly hours
        </button>

        <dialog
            ref={dialogRef}
            onCancel={(event) => {
                if (isSaving) event.preventDefault()
            }}
            className='fixed inset-0 m-auto max-h-[85vh] w-11/12 max-w-xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl backdrop:bg-black/50'
        >
            <h2 id='weekly-hours-title' className='text-xl font-semibold'>Weekly hours</h2>

            <form
                className='mt-4'
                onSubmit={(event) => {
                    event.preventDefault()
                    void saveHours()
                }}
            >
                <fieldset disabled={isSaving} className='space-y-4'>
                    <label className='block'>
                        Appointment duration
                        <select
                            className='ml-2 rounded border border-slate-300 p-2'
                            value={slotMinutes}
                            onChange={(event) => setSlotMinutes(Number(event.target.value))}
                        >
                            <option value={15}>15 min</option>
                            <option value={30}>30 min</option>
                            <option value={60}>60 min</option>
                        </select>
                    </label>

                    <label className='block'>
                        Booking window

                        <select
                            className='ml-2 rounded border border-slate-300 p-2'
                            value={bookingWindowDays}
                            onChange={(event) => setBookingWindowDays(Number(event.target.value))}
                        >
                            <option value={7}>7 days</option>
                            <option value={14}>30 days</option>
                            <option value={30}>30 days</option>
                            <option value={60}>60 days</option>
                            <option value={90}>90 days</option>
                        </select>
                    </label>

                    <p className='text-sm text-slate-600'>
                        How far in advance customers can book appointments
                    </p>

                    <label className='block'>
                        Minimum booking notice
                        <select
                            className='ml-2 rounded border border-slate-300 p-2'
                            value={minimumNoticeHours}
                            onChange={(event) => setMinimumNoticeHours(Number(event.target.value))}
                        >
                            <option value={0}>No minimum</option>
                            <option value={1}>1 hour</option>
                            <option value={2}>2 hours</option>
                            <option value={12}>12 hours</option>
                            <option value={24}>24 hours</option>
                        </select>
                    </label>

                    <p className='text-sm text-slate-600'>
                        Customers must book at least this far in advance.
                    </p>
                    {rows.map((row) => (
                        <div key={row.rowId} className='flex flex-wrap items-end gap-3'>
                            <label className='grid gap-1'>
                                Day
                                <select
                                    className='rounded border border-slate-300 p-2'
                                    value={row.dayOfWeek}
                                    onChange={(event) => updateRow(row.rowId, {
                                        dayOfWeek: Number(event.target.value)
                                    })}
                                >
                                    {weekdays.map(({value, label}) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>
                            </label>

                            <label className='grid gap-1'>
                                Start time
                                <input 
                                    type="time" 
                                    required
                                    value={row.startTime}
                                    className='rounded border border-slate-300 p-2'
                                    onChange={(event) => updateRow(row.rowId, {
                                        startTime: event.target.value
                                    })}
                                />
                            </label>

                            <label className='grid gap-1'>
                                End time
                                <input 
                                    type="time" 
                                    required
                                    value={row.endTime}
                                    className='rounded border border-slate-300 p-2'
                                    onChange={(event) => updateRow(row.rowId, {
                                        endTime: event.target.value
                                    })}
                                />
                            </label>

                            <button
                                type='button'
                                className='p-2 rounded text-red-700 hover:bg-red-50'
                                onClick={() => setRows((current) => current.filter((item) => item.rowId !== row.rowId))}
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <button type='button' onClick={addRange} className=' mt-4 px-4 py-2 border text-blue-700 rounded hover:bg-slate-100'>
                        + Add time range
                    </button>

                    {error && <p role='alert' className='text-red-700'>{error}</p>}

                    <div className='flex justify-between gap-3'>
                        <button 
                            type='button'
                            onClick={() => dialogRef.current?.close()}
                            className=' rounded mt-4 border border-slate-300 px-4 -y-2 hover:bg-slate-100'
                        >
                            Cancel
                        </button>
                        <button
                            type='submit'
                            className='rounded mt-4 bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50'
                        >
                            {isSaving ? 'Saving...' : 'Save hours'}
                        </button>

                    </div>
                </fieldset>
            </form>
        </dialog>
    </>
  )
}

export default WeeklyHoursDialog