import {body, query, param} from 'express-validator'
import { Temporal } from '@js-temporal/polyfill'
// Regex ensuring time is in HH:mm 00:00-23:59 format
const clockTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/

export const createBookingSystemValidators = [
    body('name')
        .isString()
        .withMessage('Name is required')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .bail()
        .isLength({max: 80})
        .withMessage('Name can be max 80 characters'),
    
    body('description')
        .optional()
        .isString()
        .withMessage('Description must be text')
        .bail()
        .trim()
        .isLength({max: 1000})
        .withMessage('Description can be max 1000 characters'),

    body('slotMinutes')
        .optional()
        .custom((value: unknown) => {
            return typeof value === 'number' && [15, 30 ,60].includes(value)
        })
        .withMessage('Choose 15, 30 or 60 minutes')

]

export const updateAvailabilityValidators = [
    body('slotMinutes')
        .custom((value: unknown) =>
            typeof value === 'number' && [15, 30, 60].includes(value)
    )
    .withMessage('Choose 15, 30 or 60 minutes'),

    body('weeklyAvailability')
        .isArray()
        .withMessage('Weekly availability must be an array')
        .bail()
        .custom((windows: unknown[]) => {
            // Keep windows already checked to detect overlaps
            const checked: {
                dayOfWeek: number,
                startTime: string,
                endTime: string
            }[] = []

            for (const window of windows) {
                if(typeof window !== 'object' || window === null) {
                    throw new Error('Invalid availability window')
                }

                const {dayOfWeek, startTime, endTime} = window as Record<string, unknown>

                // Weekdays are whole numbers, Sunday is 0 and Saturday is 6
                if (typeof dayOfWeek !== 'number' || !Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
                    throw new Error('Invalid day of week')
                }

                // Verify start is before the end and in correct format
                if (
                    typeof startTime !== 'string' ||
                    typeof endTime !== 'string' ||
                    !clockTime.test(startTime) ||
                    !clockTime.test(endTime) ||
                    startTime >= endTime
                ) {
                    throw new Error('Use HH:mm format with end after the start')
                }

                // Overlap exists if window starts before other one ends
                const overlaps = checked.some((other) => other.dayOfWeek === dayOfWeek && startTime < other.endTime && endTime > other.startTime)

                if (overlaps) {
                    throw new Error('Opening hours on the same day cannot overlap')
                }

                checked.push({dayOfWeek, startTime, endTime})

            }
            return true
        }),

        body('bookingWindowDays')
            .custom((value) => {
                return typeof value === 'number'  && [7, 14, 30, 60, 90].includes(value)
            })
            .withMessage('Invalid booking window'),
        
        body('minimumNoticeHours')
            .custom((value) => {
                return typeof value === 'number' && [0, 1, 2, 12, 24].includes(value)
            })
            .withMessage('Invalid minimum notice')
]

export const getAvailableSlotsValidators = [
    // Validate calendar ID from the URL
    param('id')
        .isMongoId()
        .withMessage('Invalid calendar ID'),
    
    // Validate requested date from the query parameters
    query('date')
        .isString()
        .withMessage('Date is required')
        .bail()
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage('Use YYYY-MM-DD format')
        .bail()
        // Validate date being an actual date not just numbers in correct format
        .custom((value: string) => {
            Temporal.PlainDate.from(value)
            return true
        })
        .withMessage('Invalid date'),
    
    // Allow customer to request up to seven days at a time
    query('days')
        .optional()
        .isString()
        .withMessage('Invalid number of days')
        .bail()
        .isInt({min: 1, max: 7})
        .withMessage('Days must be between 1 and 7')
]