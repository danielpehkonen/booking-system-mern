import express from 'express'
import {protect} from '../middleware/authMiddleware.js'
import { createBookingSystem, getBookingSystems, getBookingSystem, deleteBookingSystem, updateAvailability } from '../controllers/bookingSystemController.js'
import { createBookingSystemValidators, updateAvailabilityValidators } from '../validators/bookingSystemValidators.js'

const bookingSystemRouter = express.Router()

bookingSystemRouter.post('/', protect, createBookingSystemValidators, createBookingSystem)
bookingSystemRouter.get('/', protect, getBookingSystems)
bookingSystemRouter.get('/:id', protect, getBookingSystem)
bookingSystemRouter.delete('/:id', protect, deleteBookingSystem)
bookingSystemRouter.put('/:id/availability', protect, updateAvailabilityValidators, updateAvailability)

export default bookingSystemRouter