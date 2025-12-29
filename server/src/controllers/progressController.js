const User = require('../models/User');
const Mood = require('../models/Mood');

// Achievement definitions
const ACHIEVEMENTS = {
    first_mood: { id: 'first_mood', name: 'First Step', description: 'Logged your first mood', icon: '🌱', requirement: 1 },
    mood_week: { id: 'mood_week', name: 'Week Warrior', description: 'Logged moods for 7 days', icon: '📅', requirement: 7 },
    mood_month: { id: 'mood_month', name: 'Monthly Master', description: 'Logged moods for 30 days', icon: '📆', requirement: 30 },
    streak_3: { id: 'streak_3', name: 'On a Roll', description: '3-day streak', icon: '🔥', requirement: 3 },
    streak_7: { id: 'streak_7', name: 'Week Streak', description: '7-day streak', icon: '⚡', requirement: 7 },
    streak_14: { id: 'streak_14', name: 'Fortnight Fighter', description: '14-day streak', icon: '💫', requirement: 14 },
    streak_30: { id: 'streak_30', name: 'Monthly Champion', description: '30-day streak', icon: '🏆', requirement: 30 },
    moods_10: { id: 'moods_10', name: 'Mood Explorer', description: 'Logged 10 moods', icon: '🎯', requirement: 10 },
    moods_50: { id: 'moods_50', name: 'Emotion Expert', description: 'Logged 50 moods', icon: '🌟', requirement: 50 },
    moods_100: { id: 'moods_100', name: 'Mindfulness Master', description: 'Logged 100 moods', icon: '👑', requirement: 100 }
};

// @desc    Get user progress and achievements
// @route   GET /api/progress
// @access  Private
const getProgress = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        // Get mood stats for charts
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const moodHistory = await Mood.find({
            userId: req.user._id,
            createdAt: { $gte: thirtyDaysAgo }
        }).sort({ createdAt: 1 });

        // Calculate daily averages for chart
        const dailyData = {};
        moodHistory.forEach(mood => {
            const dateKey = mood.createdAt.toISOString().split('T')[0];
            if (!dailyData[dateKey]) {
                dailyData[dateKey] = { total: 0, count: 0 };
            }
            dailyData[dateKey].total += mood.moodScore;
            dailyData[dateKey].count += 1;
        });

        const chartData = Object.entries(dailyData).map(([date, data]) => ({
            date,
            averageMood: Math.round((data.total / data.count) * 10) / 10,
            entries: data.count
        }));

        // Get total mood count
        const totalMoods = await Mood.countDocuments({ userId: req.user._id });

        // Map user achievements to full achievement data
        const unlockedAchievements = (user.achievements || []).map(a => ({
            ...ACHIEVEMENTS[a.id],
            unlockedAt: a.unlockedAt
        })).filter(a => a.id);

        // Get all possible achievements with locked status
        const allAchievements = Object.values(ACHIEVEMENTS).map(achievement => {
            const unlocked = unlockedAchievements.find(a => a.id === achievement.id);
            return {
                ...achievement,
                unlocked: !!unlocked,
                unlockedAt: unlocked?.unlockedAt || null
            };
        });

        res.json({
            streak: user.streak || { current: 0, longest: 0 },
            stats: {
                totalMoods,
                totalExercises: user.stats?.totalExercises || 0,
                totalMessages: user.stats?.totalMessages || 0
            },
            chartData,
            achievements: allAchievements
        });
    } catch (error) {
        console.error('Get progress error:', error);
        res.status(500).json({ message: 'Server error fetching progress' });
    }
};

// @desc    Update streak (called after mood logging)
// @route   POST /api/progress/streak
// @access  Private
const updateStreak = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const lastActivity = user.streak?.lastActivityDate;
        let currentStreak = user.streak?.current || 0;
        let longestStreak = user.streak?.longest || 0;

        if (lastActivity) {
            const lastDate = new Date(lastActivity);
            lastDate.setHours(0, 0, 0, 0);

            const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));

            if (diffDays === 0) {
                // Same day, no change
            } else if (diffDays === 1) {
                // Consecutive day
                currentStreak += 1;
            } else {
                // Streak broken
                currentStreak = 1;
            }
        } else {
            currentStreak = 1;
        }

        // Update longest streak if current is higher
        if (currentStreak > longestStreak) {
            longestStreak = currentStreak;
        }

        // Check for new achievements
        const newAchievements = [];
        const existingIds = (user.achievements || []).map(a => a.id);
        const totalMoods = await Mood.countDocuments({ userId: req.user._id });

        // Check streak achievements
        if (currentStreak >= 3 && !existingIds.includes('streak_3')) {
            newAchievements.push({ id: 'streak_3', unlockedAt: new Date() });
        }
        if (currentStreak >= 7 && !existingIds.includes('streak_7')) {
            newAchievements.push({ id: 'streak_7', unlockedAt: new Date() });
        }
        if (currentStreak >= 14 && !existingIds.includes('streak_14')) {
            newAchievements.push({ id: 'streak_14', unlockedAt: new Date() });
        }
        if (currentStreak >= 30 && !existingIds.includes('streak_30')) {
            newAchievements.push({ id: 'streak_30', unlockedAt: new Date() });
        }

        // Check mood count achievements
        if (totalMoods >= 1 && !existingIds.includes('first_mood')) {
            newAchievements.push({ id: 'first_mood', unlockedAt: new Date() });
        }
        if (totalMoods >= 10 && !existingIds.includes('moods_10')) {
            newAchievements.push({ id: 'moods_10', unlockedAt: new Date() });
        }
        if (totalMoods >= 50 && !existingIds.includes('moods_50')) {
            newAchievements.push({ id: 'moods_50', unlockedAt: new Date() });
        }
        if (totalMoods >= 100 && !existingIds.includes('moods_100')) {
            newAchievements.push({ id: 'moods_100', unlockedAt: new Date() });
        }

        // Update user
        user.streak = {
            current: currentStreak,
            longest: longestStreak,
            lastActivityDate: today
        };

        if (newAchievements.length > 0) {
            user.achievements = [...(user.achievements || []), ...newAchievements];
        }

        user.stats = user.stats || {};
        user.stats.totalMoods = totalMoods;

        // Update goals - reset if needed and increment
        const now = new Date();
        const lastReset = user.goals?.lastReset ? new Date(user.goals.lastReset) : null;

        // Initialize goals if not exists
        if (!user.goals) {
            user.goals = {
                daily: { moods: { target: 1, current: 0 }, exercises: { target: 1, current: 0 } },
                weekly: { moods: { target: 5, current: 0 }, exercises: { target: 3, current: 0 } },
                lastReset: now
            };
        }

        // Check if we need to reset daily goals (new day)
        if (lastReset) {
            const lastResetDate = new Date(lastReset);
            lastResetDate.setHours(0, 0, 0, 0);
            const todayDate = new Date(now);
            todayDate.setHours(0, 0, 0, 0);

            if (todayDate > lastResetDate) {
                // New day - reset daily goals
                user.goals.daily.moods.current = 0;
                user.goals.daily.exercises.current = 0;

                // Check if new week (Monday reset)
                const dayOfWeek = todayDate.getDay();
                const lastDayOfWeek = lastResetDate.getDay();
                const daysDiff = Math.floor((todayDate - lastResetDate) / (1000 * 60 * 60 * 24));

                // Reset weekly if more than 7 days or if we crossed a Monday
                if (daysDiff >= 7 || (dayOfWeek === 1 && daysDiff > 0)) {
                    user.goals.weekly.moods.current = 0;
                    user.goals.weekly.exercises.current = 0;
                }

                user.goals.lastReset = now;
            }
        }

        // Increment mood goals
        user.goals.daily.moods.current = (user.goals.daily.moods.current || 0) + 1;
        user.goals.weekly.moods.current = (user.goals.weekly.moods.current || 0) + 1;

        await user.save();

        res.json({
            streak: user.streak,
            goals: user.goals,
            newAchievements: newAchievements.map(a => ({
                ...ACHIEVEMENTS[a.id],
                unlockedAt: a.unlockedAt
            }))
        });
    } catch (error) {
        console.error('Update streak error:', error);
        res.status(500).json({ message: 'Server error updating streak' });
    }
};

// @desc    Record exercise completion
// @route   POST /api/progress/exercise-complete
// @access  Private
const completeExercise = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        // Initialize stats if not exists
        if (!user.stats) {
            user.stats = { totalMoods: 0, totalExercises: 0, totalMessages: 0 };
        }

        // Increment exercise count
        user.stats.totalExercises = (user.stats.totalExercises || 0) + 1;

        // Update goals - reset if needed and increment
        const now = new Date();
        const lastReset = user.goals?.lastReset ? new Date(user.goals.lastReset) : null;

        // Initialize goals if not exists
        if (!user.goals) {
            user.goals = {
                daily: { moods: { target: 1, current: 0 }, exercises: { target: 1, current: 0 } },
                weekly: { moods: { target: 5, current: 0 }, exercises: { target: 3, current: 0 } },
                lastReset: now
            };
        }

        // Check if we need to reset goals (new day/week)
        if (lastReset) {
            const lastResetDate = new Date(lastReset);
            lastResetDate.setHours(0, 0, 0, 0);
            const todayDate = new Date(now);
            todayDate.setHours(0, 0, 0, 0);

            if (todayDate > lastResetDate) {
                // New day - reset daily goals
                user.goals.daily.moods.current = 0;
                user.goals.daily.exercises.current = 0;

                // Check if new week (Monday reset)
                const dayOfWeek = todayDate.getDay();
                const daysDiff = Math.floor((todayDate - lastResetDate) / (1000 * 60 * 60 * 24));

                // Reset weekly if more than 7 days or if we crossed a Monday
                if (daysDiff >= 7 || (dayOfWeek === 1 && daysDiff > 0)) {
                    user.goals.weekly.moods.current = 0;
                    user.goals.weekly.exercises.current = 0;
                }

                user.goals.lastReset = now;
            }
        }

        // Increment exercise goals
        user.goals.daily.exercises.current = (user.goals.daily.exercises.current || 0) + 1;
        user.goals.weekly.exercises.current = (user.goals.weekly.exercises.current || 0) + 1;

        await user.save();

        res.json({
            totalExercises: user.stats.totalExercises,
            goals: user.goals,
            message: 'Exercise completed!'
        });
    } catch (error) {
        console.error('Complete exercise error:', error);
        res.status(500).json({ message: 'Server error recording exercise' });
    }
};

module.exports = { getProgress, updateStreak, completeExercise, ACHIEVEMENTS };
