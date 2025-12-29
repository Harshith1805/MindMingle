const express = require('express');
const { getRooms, getRoom, seedRooms } = require('../controllers/peerController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// All routes are protected
router.use(protect);

// Routes
router.get('/rooms', getRooms);
router.get('/rooms/:id', getRoom);
router.post('/rooms/seed', seedRooms);

module.exports = router;
