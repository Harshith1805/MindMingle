const PeerRoom = require('../models/PeerRoom');
const PeerMessage = require('../models/PeerMessage');

// @desc    Get all active rooms
// @route   GET /api/peer/rooms
// @access  Private
const getRooms = async (req, res) => {
    try {
        const rooms = await PeerRoom.find({ isActive: true }).sort({ participantCount: -1 });
        res.json(rooms);
    } catch (error) {
        console.error('Get rooms error:', error);
        res.status(500).json({ message: 'Server error fetching rooms' });
    }
};

// @desc    Get room by ID with recent messages
// @route   GET /api/peer/rooms/:id
// @access  Private
const getRoom = async (req, res) => {
    try {
        const room = await PeerRoom.findById(req.params.id);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        const messages = await PeerMessage.find({ roomId: room._id })
            .sort({ timestamp: -1 })
            .limit(50);

        res.json({
            room,
            messages: messages.reverse()
        });
    } catch (error) {
        console.error('Get room error:', error);
        res.status(500).json({ message: 'Server error fetching room' });
    }
};

// @desc    Seed initial rooms
// @route   POST /api/peer/rooms/seed
// @access  Private
const seedRooms = async (req, res) => {
    try {
        const existingCount = await PeerRoom.countDocuments();
        if (existingCount > 0) {
            return res.status(400).json({ message: 'Rooms already seeded' });
        }

        const rooms = [
            {
                name: 'Anxiety Support',
                topic: 'anxiety',
                description: 'A safe space to share and discuss anxiety experiences with others who understand.'
            },
            {
                name: 'Stress Management',
                topic: 'stress',
                description: 'Connect with others dealing with stress and share coping strategies.'
            },
            {
                name: 'General Wellness',
                topic: 'general',
                description: 'A welcoming space for all mental wellness topics and general support.'
            },
            {
                name: 'Work-Life Balance',
                topic: 'work-life',
                description: 'Discuss challenges and tips for maintaining healthy work-life balance.'
            },
            {
                name: 'Self-Care Circle',
                topic: 'self-care',
                description: 'Share self-care practices and encourage each other in wellness journeys.'
            },
            {
                name: 'Depression Support',
                topic: 'depression',
                description: 'A compassionate space for those experiencing depression to connect and support each other.'
            }
        ];

        await PeerRoom.insertMany(rooms);
        res.status(201).json({ message: `${rooms.length} rooms seeded successfully` });
    } catch (error) {
        console.error('Seed rooms error:', error);
        res.status(500).json({ message: 'Server error seeding rooms' });
    }
};

module.exports = { getRooms, getRoom, seedRooms };
