const express = require('express');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

const router = express.Router();

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Admin
router.get('/stats', protect, adminOnly, async (req, res, next) => {
    try {
        const [
            totalDoctors,
            totalUsers,
            totalAppointments,
            pendingAppointments,
            confirmedAppointments,
            cancelledAppointments,
            todayAppointments,
        ] = await Promise.all([
            Doctor.countDocuments({ isAvailable: true }),
            User.countDocuments({ role: 'user' }),
            Appointment.countDocuments(),
            Appointment.countDocuments({ status: 'pending' }),
            Appointment.countDocuments({ status: 'confirmed' }),
            Appointment.countDocuments({ status: 'cancelled' }),
            Appointment.countDocuments({
                date: new Date().toISOString().split('T')[0],
                status: { $ne: 'cancelled' },
            }),
        ]);

        res.json({
            success: true,
            stats: {
                totalDoctors,
                totalUsers,
                totalAppointments,
                pendingAppointments,
                confirmedAppointments,
                cancelledAppointments,
                todayAppointments,
            },
        });
    } catch (err) {
        next(err);
    }
});

// @route   GET /api/admin/activity
// @desc    Get recent activity feed
// @access  Admin
router.get('/activity', protect, adminOnly, async (req, res, next) => {
    try {
        const recentAppointments = await Appointment.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('patientName doctorName status createdAt');

        const recentDoctors = await Doctor.find()
            .sort({ createdAt: -1 })
            .limit(3)
            .select('name specialty createdAt');

        const activity = [
            ...recentAppointments.map((a) => ({
                type: 'appointment',
                icon: '📅',
                text: `${a.patientName} booked with ${a.doctorName}`,
                status: a.status,
                time: a.createdAt,
            })),
            ...recentDoctors.map((d) => ({
                type: 'doctor',
                icon: '👨‍⚕️',
                text: `Dr. ${d.name} (${d.specialty}) added`,
                time: d.createdAt,
            })),
        ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 8);

        res.json({ success: true, activity });
    } catch (err) {
        next(err);
    }
});

// @route   GET /api/admin/users
// @desc    Get all registered users
// @access  Admin
router.get('/users', protect, adminOnly, async (req, res, next) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, count: users.length, users });
    } catch (err) {
        next(err);
    }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Admin
router.delete('/users/:id', protect, adminOnly, async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot delete admin' });
        await User.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'User deleted' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
