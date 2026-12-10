import express from 'express'
import {protect} from '../middleware/authMiddleware.js'
import { createBookingSystem, getBookingSystems } from '../controllers/bookingSystemController.js'
import { createBookingSystemValidators } from '../validators/bookingSystemValidators.js'

const bookingSystemRouter = express.Router()

bookingSystemRouter.post('/', protect, createBookingSystemValidators, createBookingSystem)
bookingSystemRouter.get('/', protect, getBookingSystems)

export default bookingSystemRouter