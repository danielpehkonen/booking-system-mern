import express from "express";
import { createBooking } from "../controllers/bookingController.js";
import { createBookingValidator } from "../validators/bookingValidators.js";

const bookingRouter = express.Router()

bookingRouter.post('/:id/bookings', createBookingValidator, createBooking)

export default bookingRouter