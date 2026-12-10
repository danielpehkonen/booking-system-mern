import type {Response, NextFunction} from 'express'
import type { CustomRequest } from '../middleware/authMiddleware.js'
import { validationResult } from 'express-validator'
import BookingSystem from '../models/BookingSystem.js'

// @desc    Create a booking system
// @route   POST /api/booking-systems
// @access  Private
export const createBookingSystem = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            res.status(401)
            throw new Error('Not authorized')
        }

        const errors = validationResult(req)

        if (!errors.isEmpty()) {
            res.status(400)
            throw new Error(errors.array()[0]?.msg ?? 'Invalid input')
        }

        const {name, description, slotMinutes} = req.body

        // Use authenticated user as owner
        const bookingSystem = await BookingSystem.create({
            ownerId: req.user.id,
            name,
            description,
            slotMinutes
        })

        res.status(201).json(bookingSystem)
    } catch(error) {
        next(error)
    }
}

// @desc    Get current user's booking systems
// @route   GET /api/booking-systems
// @access  Private
export const getBookingSystems = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            res.status(401)
            throw new Error('Not authorized')
        }

        // Return user's owned booking systems
        const bookingSystems = await BookingSystem.find({
            ownerId: req.user.id,
        }).sort({createdAt: -1})

        res.status(200).json(bookingSystems)
    } catch (error) {
        next(error)
    }
}