const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        patientName: {
            type: String,
            required: [true, 'Patient name is required'],
            trim: true,
        },
        patientPhone: {
            type: String,
            required: [true, 'Patient phone is required'],
            trim: true,
        },
        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Doctor',
            required: true,
        },
        doctorName: {
            type: String,
            required: true,
        },
        specialty: {
            type: String,
        },
        date: {
            type: String,
            required: [true, 'Appointment date is required'],
        },
        time: {
            type: String,
            required: [true, 'Appointment time is required'],
        },
        reason: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'cancelled', 'completed'],
            default: 'pending',
        },
        notes: {
            type: String,
            trim: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
