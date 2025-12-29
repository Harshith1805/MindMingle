const mongoose = require('mongoose');

const peerRoomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Room name is required'],
        trim: true
    },
    topic: {
        type: String,
        required: [true, 'Topic is required'],
        enum: ['anxiety', 'depression', 'stress', 'relationships', 'work-life', 'general', 'grief', 'self-care']
    },
    description: {
        type: String,
        default: ''
    },
    isActive: {
        type: Boolean,
        default: true
    },
    participantCount: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('PeerRoom', peerRoomSchema);
