const express = require('express');
const { getExercises, getExercise, seedExercises } = require('../controllers/mindfulnessController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Seed route - no auth required for development
router.post('/seed', seedExercises);

// Protected routes
router.use(protect);
router.get('/', getExercises);
router.get('/:id', getExercise);

module.exports = router;
