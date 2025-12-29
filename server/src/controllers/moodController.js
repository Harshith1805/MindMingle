const { validationResult } = require('express-validator');
const Mood = require('../models/Mood');

// @desc    Create mood entry
// @route   POST /api/moods
// @access  Private
const createMood = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { moodScore, emotions, note } = req.body;

        const mood = await Mood.create({
            userId: req.user._id,
            moodScore,
            emotions: emotions || [],
            note: note || ''
        });

        res.status(201).json(mood);
    } catch (error) {
        console.error('Create mood error:', error);
        res.status(500).json({ message: 'Server error creating mood entry' });
    }
};

// @desc    Get user's mood history
// @route   GET /api/moods
// @access  Private
const getMoods = async (req, res) => {
    try {
        const { limit = 30, page = 1 } = req.query;
        const skip = (page - 1) * limit;

        const moods = await Mood.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        const total = await Mood.countDocuments({ userId: req.user._id });

        res.json({
            moods,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get moods error:', error);
        res.status(500).json({ message: 'Server error fetching moods' });
    }
};

// @desc    Get mood statistics
// @route   GET /api/moods/stats
// @access  Private
const getMoodStats = async (req, res) => {
    try {
        const { days = 7 } = req.query;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

        const moods = await Mood.find({
            userId: req.user._id,
            createdAt: { $gte: startDate }
        }).sort({ createdAt: 1 });

        // Calculate average mood
        const avgMood = moods.length > 0
            ? moods.reduce((sum, m) => sum + m.moodScore, 0) / moods.length
            : 0;

        // Count emotions
        const emotionCounts = {};
        moods.forEach(mood => {
            mood.emotions.forEach(emotion => {
                emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
            });
        });

        // Daily breakdown
        const dailyMoods = {};
        moods.forEach(mood => {
            const date = mood.createdAt.toISOString().split('T')[0];
            if (!dailyMoods[date]) {
                dailyMoods[date] = { total: 0, count: 0 };
            }
            dailyMoods[date].total += mood.moodScore;
            dailyMoods[date].count += 1;
        });

        const dailyAverage = Object.entries(dailyMoods).map(([date, data]) => ({
            date,
            average: data.total / data.count
        }));

        res.json({
            averageMood: Math.round(avgMood * 10) / 10,
            totalEntries: moods.length,
            emotionCounts,
            dailyAverage,
            period: parseInt(days)
        });
    } catch (error) {
        console.error('Get mood stats error:', error);
        res.status(500).json({ message: 'Server error fetching mood statistics' });
    }
};

// @desc    Delete mood entry
// @route   DELETE /api/moods/:id
// @access  Private
const deleteMood = async (req, res) => {
    try {
        const mood = await Mood.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!mood) {
            return res.status(404).json({ message: 'Mood entry not found' });
        }

        await mood.deleteOne();
        res.json({ message: 'Mood entry deleted' });
    } catch (error) {
        console.error('Delete mood error:', error);
        res.status(500).json({ message: 'Server error deleting mood entry' });
    }
};

// @desc    Clear all mood history
// @route   DELETE /api/moods/clear-all
// @access  Private
const clearAllMoods = async (req, res) => {
    try {
        const result = await Mood.deleteMany({ userId: req.user._id });
        res.json({
            message: 'All mood history cleared',
            deletedCount: result.deletedCount
        });
    } catch (error) {
        console.error('Clear all moods error:', error);
        res.status(500).json({ message: 'Server error clearing mood history' });
    }
};

module.exports = { createMood, getMoods, getMoodStats, deleteMood, clearAllMoods };
