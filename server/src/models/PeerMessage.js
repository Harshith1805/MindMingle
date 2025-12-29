const mongoose = require('mongoose');

const peerMessageSchema = new mongoose.Schema({
    roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PeerRoom',
        required: true
    },
    anonId: {
        type: String,
        required: true
    },
    text: {
        type: String,
        required: [true, 'Message text is required'],
        maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for efficient room message retrieval
peerMessageSchema.index({ roomId: 1, timestamp: -1 });

module.exports = mongoose.model('PeerMessage', peerMessageSchema);
