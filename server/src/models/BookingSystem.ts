import {Schema, model} from 'mongoose'

const bookingSystemSchema = new Schema({
    ownerId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
    name: {type: String, required: true, trim: true, maxlength: 80},
    description: {type: String, trim: true, default: '', maxLength: 1000},
    slotMinutes: {type: Number, required: true, enum: [15, 30, 60], default: 30},
    timeZone: {type: String, required: true, default: 'Europe/Helsinki'}
},
{
    timestamps: true
})

const BookingSystem = model('BookingSystem', bookingSystemSchema)

export default BookingSystem