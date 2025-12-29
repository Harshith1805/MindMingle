const express = require('express');
const { getProgress, updateStreak, completeExercise } = require('../controllers/progressController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getProgress);
router.post('/streak', updateStreak);
router.post('/exercise-complete', completeExercise);

module.exports = router;
