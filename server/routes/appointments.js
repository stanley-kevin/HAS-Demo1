const express = require('express');
const { body, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

const router = express.Router();

// @route   GET /api/appointments
// @desc    Get appointments for logged-in user
// @access  Private
router.get('/', protect, async (req, res, next) => {
    try {
        const appointments = await Appointment.find({ patient: req.user._id })
            .sort({ createdAt: -1 });
        res.json({ success: true, count: appointments.length, appointments });
    } catch (err) {
        next(err);
    }
});

// @route   GET /api/appointments/all
// @desc    Get all appointments (admin)
// @access  Admin
router.get('/all', protect, adminOnly, async (req, res, next) => {
    try {
        const { status, date } = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (date) filter.date = date;

        const appointments = await Appointment.find(filter)
            .populate('patient', 'name email phone')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: appointments.length, appointments });
    } catch (err) {
        next(err);
    }
});

// @route   POST /api/appointments
// @desc    Book a new appointment
// @access  Private
router.post(
    '/',
    protect,
    [
        body('doctorId').notEmpty().withMessage('Doctor is required'),
        body('date').notEmpty().withMessage('Date is required'),
        body('time').notEmpty().withMessage('Time is required'),
        body('patientName').trim().notEmpty().withMessage('Patient name is required'),
        body('patientPhone').trim().notEmpty().withMessage('Patient phone is required'),
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const { doctorId, date, time, patientName, patientPhone, reason } = req.body;

            const doctor = await Doctor.findById(doctorId);
            if (!doctor) {
                return res.status(404).json({ success: false, message: 'Doctor not found' });
            }

            // Check for duplicate appointment (same doctor, date, time)
            const existing = await Appointment.findOne({
                doctor: doctorId,
                date,
                time,
                status: { $in: ['pending', 'confirmed'] },
            });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: 'That time slot is already booked. Please choose a different time.',
                });
            }

            const appointment = await Appointment.create({
                patient: req.user._id,
                patientName,
                patientPhone,
                doctor: doctorId,
                doctorName: doctor.name,
                specialty: doctor.specialty,
                date,
                time,
                reason,
            });

            res.status(201).json({
                success: true,
                message: 'Appointment booked successfully',
                appointment,
            });
        } catch (err) {
            next(err);
        }
    }
);

// @route   PUT /api/appointments/:id
// @desc    Reschedule or update appointment status
// @access  Private (own) / Admin (any)
router.put('/:id', protect, async (req, res, next) => {
    try {
        let appointment = await Appointment.findById(req.params.id);
        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        // Allow owner or admin
        const isOwner = appointment.patient.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        // Prevent editing completed/cancelled
        if (!isAdmin && ['completed', 'cancelled'].includes(appointment.status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot modify a ${appointment.status} appointment`,
            });
        }

        const allowedUpdates = isAdmin
            ? ['date', 'time', 'status', 'notes', 'patientName', 'patientPhone', 'reason']
            : ['date', 'time', 'patientName', 'patientPhone', 'reason'];

        allowedUpdates.forEach((field) => {
            if (req.body[field] !== undefined) appointment[field] = req.body[field];
        });

        await appointment.save();

        res.json({ success: true, message: 'Appointment updated successfully', appointment });
    } catch (err) {
        next(err);
    }
});

// @route   DELETE /api/appointments/:id
// @desc    Cancel appointment
// @access  Private (own) / Admin (any)
router.delete('/:id', protect, async (req, res, next) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        const isOwner = appointment.patient.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        appointment.status = 'cancelled';
        await appointment.save();

        res.json({ success: true, message: 'Appointment cancelled successfully' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
