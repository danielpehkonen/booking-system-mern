import {Schema, model} from 'mongoose'

const availabilityWindowSchema = new Schema({
    dayOfWeek: {type: Number, required: true, min: 0, max: 6},
    startTime: {type: String, required: true},
    endTime: {type: String, required: true}
},
{_id: false})

const bookingSystemSchema = new Schema({
    ownerId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
    name: {type: String, required: true, trim: true, maxlength: 80},
    description: {type: String, trim: true, default: '', maxLength: 1000},
    slotMinutes: {type: Number, required: true, enum: [15, 30, 60], default: 30},
    timeZone: {type: String, required: true, default: 'Europe/Helsinki'},
    weeklyAvailability: {type: [availabilityWindowSchema], default: []}
},
{
    timestamps: true
})

const BookingSystem = model('BookingSystem', bookingSystemSchema)

export default BookingSystem