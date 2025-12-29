const { validationResult } = require('express-validator');
const Reminder = require('../models/Reminder');

// @desc    Get user's reminders
// @route   GET /api/reminders
// @access  Private
const getReminders = async (req, res) => {
    try {
        const reminders = await Reminder.find({ userId: req.user._id })
            .populate('exerciseId', 'title type')
            .sort({ time: 1 });
        res.json(reminders);
    } catch (error) {
        console.error('Get reminders error:', error);
        res.status(500).json({ message: 'Server error fetching reminders' });
    }
};

// @desc    Create reminder
// @route   POST /api/reminders
// @access  Private
const createReminder = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { exerciseId, title, time, frequency, days } = req.body;

        const reminder = await Reminder.create({
            userId: req.user._id,
            exerciseId,
            title,
            time,
            frequency: frequency || 'daily',
            days: days || []
        });

        const populatedReminder = await Reminder.findById(reminder._id)
            .populate('exerciseId', 'title type');

        res.status(201).json(populatedReminder);
    } catch (error) {
        console.error('Create reminder error:', error);
        res.status(500).json({ message: 'Server error creating reminder' });
    }
};

// @desc    Update reminder
// @route   PUT /api/reminders/:id
// @access  Private
const updateReminder = async (req, res) => {
    try {
        const { title, time, frequency, days, isActive } = req.body;

        const reminder = await Reminder.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!reminder) {
            return res.status(404).json({ message: 'Reminder not found' });
        }

        if (title) reminder.title = title;
        if (time) reminder.time = time;
        if (frequency) reminder.frequency = frequency;
        if (days) reminder.days = days;
        if (isActive !== undefined) reminder.isActive = isActive;

        await reminder.save();

        const populatedReminder = await Reminder.findById(reminder._id)
            .populate('exerciseId', 'title type');

        res.json(populatedReminder);
    } catch (error) {
        console.error('Update reminder error:', error);
        res.status(500).json({ message: 'Server error updating reminder' });
    }
};

// @desc    Delete reminder
// @route   DELETE /api/reminders/:id
// @access  Private
const deleteReminder = async (req, res) => {
    try {
        const reminder = await Reminder.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!reminder) {
            return res.status(404).json({ message: 'Reminder not found' });
        }

        await reminder.deleteOne();
        res.json({ message: 'Reminder deleted successfully' });
    } catch (error) {
        console.error('Delete reminder error:', error);
        res.status(500).json({ message: 'Server error deleting reminder' });
    }
};

module.exports = { getReminders, createReminder, updateReminder, deleteReminder };
