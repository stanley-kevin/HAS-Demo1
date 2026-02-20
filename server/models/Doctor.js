const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Doctor name is required'],
            trim: true,
        },
        specialty: {
            type: String,
            required: [true, 'Specialty is required'],
            trim: true,
        },
        department: {
            type: String,
            required: [true, 'Department is required'],
            enum: ['Cardiology', 'Orthopedics', 'Dermatology', 'Neurology', 'Pediatrics', 'General Medicine', 'Gynecology', 'ENT'],
        },
        location: {
            type: String,
            required: [true, 'Location is required'],
            trim: true,
        },
        experience: {
            type: String,
            default: '5+ years',
        },
        availability: {
            type: String,
            default: 'Mon–Fri',
        },
        initials: {
            type: String,
            trim: true,
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
            default: 4.5,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
