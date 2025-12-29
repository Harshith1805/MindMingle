const express = require('express');
const { body } = require('express-validator');
const { getReminders, createReminder, updateReminder, deleteReminder } = require('../controllers/reminderController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Validation rules
const reminderValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Reminder title is required'),
    body('time')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
        .withMessage('Time must be in HH:MM format'),
    body('frequency')
        .optional()
        .isIn(['daily', 'weekdays', 'weekends', 'weekly'])
        .withMessage('Invalid frequency')
];

// All routes are protected
router.use(protect);

// Routes
router.route('/')
    .get(getReminders)
    .post(reminderValidation, createReminder);

router.route('/:id')
    .put(updateReminder)
    .delete(deleteReminder);

module.exports = router;
