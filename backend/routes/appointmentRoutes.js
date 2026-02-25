const express = require('express');
const { 
    createAppointment, 
    getAppointments, 
    updateAppointmentStatus,
    getDoctors 
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect); // All routes require authentication

router.get('/doctors', getDoctors);
router.route('/')
    .post(authorize('patient'), createAppointment)
    .get(getAppointments);

router.route('/:id')
    .put(authorize('doctor'), updateAppointmentStatus);

module.exports = router;