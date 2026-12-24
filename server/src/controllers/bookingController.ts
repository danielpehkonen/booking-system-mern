import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { Temporal } from "@js-temporal/polyfill";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import BookingSystem from "../models/BookingSystem.js";
import { getBookableSlots } from "../utils/getBookableSlots.js";

// @desc    Create a new booking
// @route   POST /api/booking-systems/:id/bookings
// @access  Public
export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const errors = validationResult(req)

        if(!errors.isEmpty()) {
            res.status(400)
            throw new Error(errors.array()[0]?.msg ?? 'Invalid input')
        }

        const {id} = req.params

        const {customerName, customerEmail, date, startTime} = req.body

        // Find the calendar and its booking settings
        const bookingSystem = await BookingSystem.findById(id)
            .select(
                'timeZone slotMinutes bookingWindowDays minimumNoticeHours weeklyAvailability'
            )

        if(!bookingSystem) {
            res.status(404)
            throw new Error('Calendar not found')
        }

        // Recalculate allowed appointment times before booking
        const slots = getBookableSlots(bookingSystem, date)

        // Find appointment selected by the customer
        const selectedSlot = slots.find((slot) => slot.startTime === startTime)

        if(!selectedSlot) {
            res.status(400)
            throw new Error('Selected time not available')
        }
        // Convert selected date into a Temporal date
        const bookingDate = Temporal.PlainDate.from(date)

        // Combine the date and start time using the calendar's time zone
        const start = bookingDate
            .toPlainDateTime(selectedSlot.startTime)
            .toZonedDateTime(bookingSystem.timeZone, {
                disambiguation: 'reject'
            })

        // Calculate end time
        const end = bookingDate
            .toPlainDateTime(selectedSlot.endTime)
            .toZonedDateTime(bookingSystem.timeZone, {
                disambiguation: 'reject'
            })

        const booking = await Booking.create({
            bookingSystemId: bookingSystem._id,
            customerName,
            customerEmail,
            startTime: new Date(start.epochMilliseconds),
            endTime: new Date(end.epochMilliseconds)
        })

        res.status(201).json({
            message: 'Booking confirmed',
            id: booking.id,
            date,
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
            status: booking.status
        })


    } catch (error) {
        if(error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
            res.status(409)
            next(new Error('This slot has already been booked'))
            return
        }
        next(error)

    }
}