const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    exerciseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MindfulnessExercise'
    },
    title: {
        type: String,
        required: [true, 'Reminder title is required'],
        trim: true
    },
    time: {
        type: String,
        required: [true, 'Reminder time is required'],
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format']
    },
    frequency: {
        type: String,
        enum: ['daily', 'weekdays', 'weekends', 'weekly'],
        default: 'daily'
    },
    days: [{
        type: String,
        enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for user reminders
reminderSchema.index({ userId: 1, isActive: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
