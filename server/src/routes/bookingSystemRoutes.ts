import express from 'express'
import {protect} from '../middleware/authMiddleware.js'
import { createBookingSystem, getBookingSystems, getBookingSystem, deleteBookingSystem, updateAvailability, getAvailableSlots } from '../controllers/bookingSystemController.js'
import { createBookingSystemValidators, updateAvailabilityValidators, getAvailableSlotsValidators } from '../validators/bookingSystemValidators.js'

const bookingSystemRouter = express.Router()

bookingSystemRouter.post('/', protect, createBookingSystemValidators, createBookingSystem)
bookingSystemRouter.get('/', protect, getBookingSystems)
bookingSystemRouter.get('/:id', protect, getBookingSystem)
bookingSystemRouter.get('/:id/availability', getAvailableSlotsValidators, getAvailableSlots)
bookingSystemRouter.delete('/:id', protect, deleteBookingSystem)
bookingSystemRouter.put('/:id/availability', protect, updateAvailabilityValidators, updateAvailability)


export default bookingSystemRouter