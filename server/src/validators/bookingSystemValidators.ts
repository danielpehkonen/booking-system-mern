import {body} from 'express-validator'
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
        .custom((value: unknown) => {
            return typeof value === 'number' && [15, 30 ,60].includes(value)
        })
        .withMessage('Choose 15, 30 or 60 minutes')

]