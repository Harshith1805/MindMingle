const MindfulnessExercise = require('../models/MindfulnessExercise');

// @desc    Get all exercises
// @route   GET /api/exercises
// @access  Private
const getExercises = async (req, res) => {
    try {
        const { type, level, category, search } = req.query;

        let query = {};

        if (type && type !== 'all') {
            query.type = type;
        }

        if (level && level !== 'all') {
            query.level = level;
        }

        if (category && category !== 'all') {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const exercises = await MindfulnessExercise.find(query).sort({ title: 1 });
        res.json(exercises);
    } catch (error) {
        console.error('Get exercises error:', error);
        res.status(500).json({ message: 'Server error fetching exercises' });
    }
};

// @desc    Get single exercise
// @route   GET /api/exercises/:id
// @access  Private
const getExercise = async (req, res) => {
    try {
        const exercise = await MindfulnessExercise.findById(req.params.id);

        if (!exercise) {
            return res.status(404).json({ message: 'Exercise not found' });
        }

        res.json(exercise);
    } catch (error) {
        console.error('Get exercise error:', error);
        res.status(500).json({ message: 'Server error fetching exercise' });
    }
};

// @desc    Seed initial exercises (admin only - for development)
// @route   POST /api/exercises/seed
// @access  Public (for development)
const seedExercises = async (req, res) => {
    try {
        // Always clear and re-seed to fix any duplicates
        await MindfulnessExercise.deleteMany({});
        console.log('Cleared all existing exercises');

        const exercises = [
            {
                title: 'Deep Breathing',
                type: 'breathing',
                category: 'stress-relief',
                icon: '🌬️',
                duration: 5,
                description: 'A simple deep breathing exercise to calm your mind and reduce stress. Focus on slow, deep breaths to activate your parasympathetic nervous system.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Find a comfortable seated position' },
                    { step: 2, text: 'Close your eyes and relax your shoulders' },
                    { step: 3, text: 'Breathe in slowly through your nose for 4 counts' },
                    { step: 4, text: 'Hold your breath for 4 counts' },
                    { step: 5, text: 'Exhale slowly through your mouth for 6 counts' },
                    { step: 6, text: 'Repeat for 5 minutes' }
                ]
            },
            {
                title: 'Box Breathing',
                type: 'breathing',
                category: 'focus',
                icon: '📦',
                duration: 5,
                description: 'A technique used by Navy SEALs to stay calm under pressure. Equal parts inhale, hold, exhale, and hold.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Sit upright in a comfortable chair' },
                    { step: 2, text: 'Exhale all air from your lungs' },
                    { step: 3, text: 'Inhale through nose for 4 seconds' },
                    { step: 4, text: 'Hold breath for 4 seconds' },
                    { step: 5, text: 'Exhale through mouth for 4 seconds' },
                    { step: 6, text: 'Hold empty lungs for 4 seconds' },
                    { step: 7, text: 'Repeat the cycle 4-5 times' }
                ]
            },
            {
                title: '4-7-8 Relaxation Breath',
                type: 'breathing',
                category: 'sleep',
                icon: '😴',
                duration: 10,
                description: 'Dr. Andrew Weil\'s relaxation technique that acts as a natural tranquilizer for the nervous system.',
                level: 'intermediate',
                instructions: [
                    { step: 1, text: 'Place the tip of your tongue behind your upper front teeth' },
                    { step: 2, text: 'Exhale completely through your mouth making a whoosh sound' },
                    { step: 3, text: 'Inhale quietly through your nose for 4 counts' },
                    { step: 4, text: 'Hold your breath for 7 counts' },
                    { step: 5, text: 'Exhale completely through mouth for 8 counts' },
                    { step: 6, text: 'Repeat the cycle 3-4 times' }
                ]
            },
            {
                title: 'Body Scan Meditation',
                type: 'meditation',
                category: 'sleep',
                icon: '🔍',
                duration: 15,
                description: 'A meditation practice that involves mentally scanning your body for areas of tension and consciously relaxing them.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Lie down or sit in a comfortable position' },
                    { step: 2, text: 'Close your eyes and take a few deep breaths' },
                    { step: 3, text: 'Start at the top of your head, notice any sensations' },
                    { step: 4, text: 'Slowly move your attention down through your face, neck, shoulders' },
                    { step: 5, text: 'Continue through your arms, chest, abdomen, legs, and feet' },
                    { step: 6, text: 'Notice areas of tension and breathe into them' },
                    { step: 7, text: 'End with awareness of your whole body' }
                ]
            },
            {
                title: 'Loving-Kindness Meditation',
                type: 'meditation',
                category: 'stress-relief',
                icon: '💗',
                duration: 15,
                description: 'Cultivate feelings of goodwill, kindness, and warmth towards yourself and others.',
                level: 'intermediate',
                instructions: [
                    { step: 1, text: 'Sit comfortably and close your eyes' },
                    { step: 2, text: 'Begin by sending love to yourself: "May I be happy, may I be healthy"' },
                    { step: 3, text: 'Extend to a loved one: "May you be happy, may you be healthy"' },
                    { step: 4, text: 'Extend to a neutral person' },
                    { step: 5, text: 'Extend to someone you have difficulty with' },
                    { step: 6, text: 'Finally, extend to all beings everywhere' }
                ]
            },
            {
                title: 'Mindful Awareness',
                type: 'meditation',
                category: 'focus',
                icon: '👁️',
                duration: 10,
                description: 'A foundational meditation practice focusing on present-moment awareness without judgment.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Find a quiet place and sit comfortably' },
                    { step: 2, text: 'Set a timer for 10 minutes' },
                    { step: 3, text: 'Focus on your natural breath' },
                    { step: 4, text: 'When thoughts arise, acknowledge them without judgment' },
                    { step: 5, text: 'Gently return your focus to your breath' },
                    { step: 6, text: 'Continue until the timer ends' }
                ]
            },
            {
                title: 'Safe Place Visualization',
                type: 'visualization',
                category: 'stress-relief',
                icon: '🏠',
                duration: 10,
                description: 'Create a mental sanctuary where you can retreat when feeling stressed or anxious.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Close your eyes and take several deep breaths' },
                    { step: 2, text: 'Imagine a place where you feel completely safe and at peace' },
                    { step: 3, text: 'Notice the details: colors, sounds, smells, textures' },
                    { step: 4, text: 'Feel the safety and peace of this place in your body' },
                    { step: 5, text: 'Stay here for as long as you need' },
                    { step: 6, text: 'When ready, slowly open your eyes' }
                ]
            },
            {
                title: 'Healing Light Visualization',
                type: 'visualization',
                category: 'sleep',
                icon: '✨',
                duration: 15,
                description: 'Imagine healing light flowing through your body, releasing tension and promoting wellness.',
                level: 'intermediate',
                instructions: [
                    { step: 1, text: 'Lie down and close your eyes' },
                    { step: 2, text: 'Imagine a warm, golden light above your head' },
                    { step: 3, text: 'Allow this light to enter through the top of your head' },
                    { step: 4, text: 'Feel it flowing down through your body' },
                    { step: 5, text: 'Wherever there is tension, the light dissolves it' },
                    { step: 6, text: 'Let the light fill your entire body' },
                    { step: 7, text: 'Rest in this healing glow' }
                ]
            },
            {
                title: 'Mountain Meditation',
                type: 'visualization',
                category: 'focus',
                icon: '🏔️',
                duration: 20,
                description: 'Embody the strength and stillness of a mountain to develop inner stability and resilience.',
                level: 'advanced',
                instructions: [
                    { step: 1, text: 'Sit in a comfortable, stable position' },
                    { step: 2, text: 'Visualize the most beautiful mountain you can imagine' },
                    { step: 3, text: 'See its peak rising into the sky, its base rooted in the earth' },
                    { step: 4, text: 'Imagine becoming one with the mountain' },
                    { step: 5, text: 'Your head is the peak, your body the stable mass' },
                    { step: 6, text: 'Weather passes by but you remain still and present' },
                    { step: 7, text: 'Carry this stability with you' }
                ]
            },
            // Yoga exercises
            {
                title: 'Sun Salutation',
                type: 'yoga',
                category: 'morning',
                icon: '☀️',
                duration: 15,
                description: 'A flowing sequence of poses that warms up the entire body and connects movement with breath.',
                level: 'intermediate',
                instructions: [
                    { step: 1, text: 'Stand at the front of your mat in Mountain Pose' },
                    { step: 2, text: 'Inhale, raise arms overhead (Upward Salute)' },
                    { step: 3, text: 'Exhale, fold forward (Forward Fold)' },
                    { step: 4, text: 'Inhale, lift halfway (Half Forward Fold)' },
                    { step: 5, text: 'Exhale, step or jump back to Plank, lower to floor' },
                    { step: 6, text: 'Inhale, lift chest (Cobra or Upward Dog)' },
                    { step: 7, text: 'Exhale, lift hips (Downward Dog), hold 5 breaths' },
                    { step: 8, text: 'Step forward and return to standing' }
                ]
            },
            {
                title: 'Cat-Cow Stretch',
                type: 'yoga',
                category: 'morning',
                icon: '🐱',
                duration: 5,
                description: 'A gentle flow between two poses that warms the body and brings flexibility to the spine.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Start on hands and knees in tabletop position' },
                    { step: 2, text: 'Inhale: Drop belly, lift chest and tailbone (Cow)' },
                    { step: 3, text: 'Exhale: Round spine, tuck chin and tailbone (Cat)' },
                    { step: 4, text: 'Continue flowing between poses with breath' },
                    { step: 5, text: 'Move slowly, feeling each vertebra' },
                    { step: 6, text: 'Repeat for 10-15 breath cycles' }
                ]
            },
            {
                title: 'Child\'s Pose',
                type: 'yoga',
                category: 'stress-relief',
                icon: '🧒',
                duration: 5,
                description: 'A restful pose that gently stretches the hips, thighs, and ankles while calming the mind.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Kneel on the floor, big toes touching' },
                    { step: 2, text: 'Sit back on your heels' },
                    { step: 3, text: 'Fold forward, extending arms in front or alongside body' },
                    { step: 4, text: 'Rest forehead on the mat' },
                    { step: 5, text: 'Breathe deeply into your back body' },
                    { step: 6, text: 'Hold for 1-3 minutes, relaxing completely' }
                ]
            },
            // Stretching exercises
            {
                title: 'Neck & Shoulder Release',
                type: 'stretching',
                category: 'energy',
                icon: '💆',
                duration: 10,
                description: 'Release tension from your neck and shoulders with these gentle stretches, perfect for desk workers.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Sit or stand with spine straight' },
                    { step: 2, text: 'Drop right ear to right shoulder, hold 30 seconds' },
                    { step: 3, text: 'Repeat on left side' },
                    { step: 4, text: 'Interlace fingers behind head, gently press chin to chest' },
                    { step: 5, text: 'Roll shoulders forward and backward 10 times each' },
                    { step: 6, text: 'Squeeze shoulder blades together, hold 10 seconds' }
                ]
            },
            {
                title: 'Spinal Twist',
                type: 'stretching',
                category: 'energy',
                icon: '🔄',
                duration: 10,
                description: 'A seated twist that releases tension in the spine and promotes spinal mobility and digestion.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Sit on floor with legs extended' },
                    { step: 2, text: 'Bend right knee, place foot outside left thigh' },
                    { step: 3, text: 'Place right hand behind you for support' },
                    { step: 4, text: 'Inhale, lengthen spine' },
                    { step: 5, text: 'Exhale, twist torso to the right' },
                    { step: 6, text: 'Hold for 5-10 breaths, then switch sides' }
                ]
            },
            {
                title: 'Standing Forward Fold',
                type: 'stretching',
                category: 'morning',
                icon: '🙇',
                duration: 5,
                description: 'A calming stretch that releases the hamstrings, calves, and lower back while calming the nervous system.',
                level: 'beginner',
                instructions: [
                    { step: 1, text: 'Stand with feet hip-width apart' },
                    { step: 2, text: 'Inhale, raise arms overhead' },
                    { step: 3, text: 'Exhale, hinge at hips and fold forward' },
                    { step: 4, text: 'Let head hang heavy, bend knees if needed' },
                    { step: 5, text: 'Hold opposite elbows and sway gently' },
                    { step: 6, text: 'Hold for 1-2 minutes, breathing deeply' }
                ]
            }
        ];

        await MindfulnessExercise.insertMany(exercises);
        res.status(201).json({ message: `${exercises.length} exercises seeded successfully` });
    } catch (error) {
        console.error('Seed exercises error:', error);
        res.status(500).json({ message: 'Server error seeding exercises' });
    }
};

module.exports = { getExercises, getExercise, seedExercises };
