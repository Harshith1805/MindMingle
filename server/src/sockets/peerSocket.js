const PeerMessage = require('../models/PeerMessage');
const PeerRoom = require('../models/PeerRoom');

// Generate anonymous ID
const generateAnonId = () => {
    const adjectives = ['Happy', 'Calm', 'Brave', 'Gentle', 'Kind', 'Wise', 'Peaceful', 'Hopeful', 'Bright', 'Strong'];
    const animals = ['Panda', 'Owl', 'Dolphin', 'Fox', 'Bear', 'Deer', 'Rabbit', 'Butterfly', 'Phoenix', 'Dove'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const animal = animals[Math.floor(Math.random() * animals.length)];
    const num = Math.floor(Math.random() * 100);
    return `${adj}${animal}${num}`;
};

const initializePeerSocket = (io) => {
    // Store anonymous IDs for each socket
    const socketAnonIds = new Map();

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        // Generate anonymous ID for this session
        const anonId = generateAnonId();
        socketAnonIds.set(socket.id, anonId);

        // Send anonymous ID to client
        socket.emit('anonId', anonId);

        // Join a room
        socket.on('joinRoom', async (roomId) => {
            try {
                socket.join(roomId);

                // Update participant count
                await PeerRoom.findByIdAndUpdate(roomId, { $inc: { participantCount: 1 } });

                // Notify room
                socket.to(roomId).emit('userJoined', {
                    anonId: socketAnonIds.get(socket.id),
                    message: `${socketAnonIds.get(socket.id)} joined the room`
                });

                console.log(`${socketAnonIds.get(socket.id)} joined room ${roomId}`);
            } catch (error) {
                console.error('Join room error:', error);
            }
        });

        // Leave a room
        socket.on('leaveRoom', async (roomId) => {
            try {
                socket.leave(roomId);

                // Update participant count
                await PeerRoom.findByIdAndUpdate(roomId, { $inc: { participantCount: -1 } });

                // Notify room
                socket.to(roomId).emit('userLeft', {
                    anonId: socketAnonIds.get(socket.id),
                    message: `${socketAnonIds.get(socket.id)} left the room`
                });

                console.log(`${socketAnonIds.get(socket.id)} left room ${roomId}`);
            } catch (error) {
                console.error('Leave room error:', error);
            }
        });

        // Send message
        socket.on('sendMessage', async ({ roomId, text }) => {
            try {
                const anonId = socketAnonIds.get(socket.id);

                // Save message to database
                const message = await PeerMessage.create({
                    roomId,
                    anonId,
                    text
                });

                // Broadcast message to room
                io.to(roomId).emit('newMessage', {
                    _id: message._id,
                    anonId,
                    text,
                    timestamp: message.timestamp
                });
            } catch (error) {
                console.error('Send message error:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Typing indicator
        socket.on('typing', (roomId) => {
            socket.to(roomId).emit('userTyping', socketAnonIds.get(socket.id));
        });

        socket.on('stopTyping', (roomId) => {
            socket.to(roomId).emit('userStoppedTyping', socketAnonIds.get(socket.id));
        });

        // Disconnect
        socket.on('disconnect', async () => {
            console.log('User disconnected:', socket.id);
            socketAnonIds.delete(socket.id);
        });
    });
};

module.exports = initializePeerSocket;
