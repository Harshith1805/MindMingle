const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    moodScore: {
        type: Number,
        required: [true, 'Mood score is required'],
        min: [1, 'Mood score must be at least 1'],
        max: [10, 'Mood score cannot exceed 10']
    },
    emotions: [{
        type: String,
        enum: ['happy', 'calm', 'anxious', 'sad', 'angry', 'stressed', 'excited', 'tired', 'hopeful', 'grateful', 'lonely', 'peaceful']
    }],
    note: {
        type: String,
        maxlength: [500, 'Note cannot exceed 500 characters'],
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for efficient querying by user and date
moodSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Mood', moodSchema);
