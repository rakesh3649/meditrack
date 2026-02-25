const Appointment = require('../models/Appointment');
const User = require('../models/User');

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Private (Patient only)
exports.createAppointment = async (req, res) => {
    try {
        const { department, doctorId, date, timeSlot } = req.body;

        // Check if doctor exists and is actually a doctor
        const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
        if (!doctor) {
            return res.status(404).json({ 
                success: false, 
                message: 'Doctor not found' 
            });
        }

        // Create appointment
        const appointment = await Appointment.create({
            department,
            doctor: doctorId,
            doctorName: doctor.name,
            patient: req.user.id,
            patientName: req.user.name,
            date,
            timeSlot,
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            data: appointment
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to book appointment', 
            error: error.message 
        });
    }
};

// @desc    Get all appointments for a user
// @route   GET /api/appointments
// @access  Private (Patient & Doctor)
exports.getAppointments = async (req, res) => {
    try {
        let appointments;

        if (req.user.role === 'doctor') {
            // Doctors see appointments assigned to them
            appointments = await Appointment.find({ doctor: req.user.id })
                .populate('patient', 'name email')
                .sort('-createdAt');
        } else {
            // Patients see their own appointments
            appointments = await Appointment.find({ patient: req.user.id })
                .populate('doctor', 'name email')
                .sort('-createdAt');
        }

        res.status(200).json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch appointments', 
            error: error.message 
        });
    }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Private (Doctor only)
exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid status. Use "approved" or "rejected"' 
            });
        }

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ 
                success: false, 
                message: 'Appointment not found' 
            });
        }

        // Check if the doctor is assigned to this appointment
        if (appointment.doctor.toString() !== req.user.id) {
            return res.status(403).json({ 
                success: false, 
                message: 'Not authorized to update this appointment' 
            });
        }

        appointment.status = status;
        await appointment.save();

        res.status(200).json({
            success: true,
            message: `Appointment ${status} successfully`,
            data: appointment
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update appointment', 
            error: error.message 
        });
    }
};

// @desc    Get all doctors (for booking)
// @route   GET /api/appointments/doctors
// @access  Private
exports.getDoctors = async (req, res) => {
    try {
        const doctors = await User.find({ role: 'doctor' }).select('name email');
        
        res.status(200).json({
            success: true,
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch doctors', 
            error: error.message 
        });
    }
};