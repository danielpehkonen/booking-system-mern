import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

interface IBookingSystem {
  _id: string,
  name: string,
  description: string,
  slotMinutes: number,
  timeZone: string
}

function Dashboard() {
  const { token, logout } = useAuth()

  const [bookingSystems, setBookingSystems] = useState<IBookingSystem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [slotMinutes, setSlotMinutes] = useState(30)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    const fetchData = async () => {
      try {
        const response = await fetch('/api/booking-systems', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal
        })

        // Clear login state if the backend rejects the token
        if (response.status === 401) {
          if (!controller.signal.aborted) {
            logout()
          }
          return
        }

        const data = await response.json()

        if (!response.ok) {
          setLoadError(data.message ?? 'Could not load booking systems')
          return
        }

        setBookingSystems(data)
      } catch (error) {
        // Cancelling a request means we don't need to show error messages to the user
        if (controller.signal.aborted) return
        console.log(error)
        setLoadError('Could not load booking systems. Please try again.')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void fetchData()

    // Cancel an unfinished request when leaving the page
    return () => controller.abort()
  }, [token, logout])



  const createBookingSystem = async () => {
    if (!token || isSubmitting || isLoading) return

    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/booking-systems', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          description,
          slotMinutes
        })
      })

      if (response.status === 401) {
        logout()
        return
      }

      const data = await response.json()

      if (!response.ok) {
        setError(data.message ?? 'Could not create booking system')
        return
      }

      // Add new booking system to the beginning of the list
      setBookingSystems((cur) => [data, ...cur])

      // Clear form after successful creation
      setName('')
      setDescription('')
      setSlotMinutes(30)
    } catch (error) {
      console.error(error)
      setError('Could not create booking system. Please try again.')

    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className='mx-auto max-w-5xl space-y-8 px-4 py-10'>
      <h1 className='text-2xl font-semibold'>Your booking systems</h1>

      <section className='rounded-md border border-slate-200 p-6'>
        <h2 className='text-xl'>Create a a new calendar</h2>

        <form className='mt-6 space-y-4'
          onSubmit={(event) => {
            event.preventDefault()
            void createBookingSystem()
          }}
        >
          <div>
            <label htmlFor="name" className='mb-1 block font-medium'>Name</label>

            <input 
              id='name' 
              name='name' 
              type='text' 
              required 
              maxLength={80} 
              value={name} 
              onChange={(event) => setName(event.target.value)}
              className='w-full rounded border border-slate-300 px-3 py-2' />
          </div>

           <div>
            <label htmlFor="description" className='mb-1 block font-medium'>Description</label>

            <textarea 
              id='description' 
              name='description' 
              rows={3}
              maxLength={1000} 
              value={description} 
              onChange={(event) => setDescription(event.target.value)}
              className='w-full rounded border border-slate-300 px-3 py-2' />
          </div>

        </form>
      </section>
      
    </div>
  )
}

export default Dashboard