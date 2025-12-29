const express = require('express');
const { body } = require('express-validator');
const { createMood, getMoods, getMoodStats, deleteMood, clearAllMoods } = require('../controllers/moodController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Validation rules
const moodValidation = [
    body('moodScore')
        .isInt({ min: 1, max: 10 })
        .withMessage('Mood score must be between 1 and 10'),
    body('emotions')
        .optional()
        .isArray()
        .withMessage('Emotions must be an array'),
    body('note')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Note cannot exceed 500 characters')
];

// All routes are protected
router.use(protect);

// Routes
router.route('/')
    .get(getMoods)
    .post(moodValidation, createMood);

router.get('/stats', getMoodStats);
router.delete('/clear-all', clearAllMoods);
router.delete('/:id', deleteMood);

module.exports = router;
