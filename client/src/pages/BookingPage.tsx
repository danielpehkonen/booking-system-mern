import {useEffect, useState} from 'react'
import { useParams } from 'react-router'
import { Temporal } from 'temporal-polyfill'

import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import themePlugin from '@fullcalendar/react/themes/monarch'

// stylesheets
import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/monarch/theme.css'
import '@fullcalendar/react/themes/monarch/palettes/purple.css'

function BookingPage() {
  return (
    <div>BookingPage</div>
  )
}

export default BookingPage