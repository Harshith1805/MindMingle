const mongoose = require('mongoose');

const mindfulnessExerciseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    type: {
        type: String,
        required: [true, 'Exercise type is required'],
        enum: ['breathing', 'meditation', 'visualization', 'yoga', 'stretching']
    },
    category: {
        type: String,
        enum: ['morning', 'stress-relief', 'sleep', 'focus', 'energy'],
        default: 'stress-relief'
    },
    duration: {
        type: Number,
        required: [true, 'Duration is required'],
        min: [1, 'Duration must be at least 1 minute']
    },
    audioUrl: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    instructions: [{
        step: Number,
        text: String
    }],
    level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    },
    imageUrl: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        default: '🧘'
    }
}, {
    timestamps: true
});

// Index for filtering
mindfulnessExerciseSchema.index({ type: 1, level: 1, category: 1 });

module.exports = mongoose.model('MindfulnessExercise', mindfulnessExerciseSchema);
