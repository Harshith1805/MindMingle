import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { createMood, getMoods, getMoodStats, deleteMood, clearAllMoods } from '../../features/mood/moodSlice';
import { getExercises } from '../../features/mindfulness/mindfulnessSlice';
import { updateStreak, getProgress } from '../../features/progress/progressSlice';
import { getMe } from '../../features/auth/authSlice';
import Card from '../../components/Common/Card';
import Button from '../../components/Common/Button';
import Confetti from '../../components/Common/Confetti';
import './MoodPage.css';

const EMOTIONS = [
    { id: 'happy', label: 'Happy', emoji: '😊' },
    { id: 'calm', label: 'Calm', emoji: '😌' },
    { id: 'anxious', label: 'Anxious', emoji: '😰' },
    { id: 'sad', label: 'Sad', emoji: '😢' },
    { id: 'angry', label: 'Angry', emoji: '😠' },
    { id: 'stressed', label: 'Stressed', emoji: '😫' },
    { id: 'excited', label: 'Excited', emoji: '🤩' },
    { id: 'tired', label: 'Tired', emoji: '😴' },
    { id: 'hopeful', label: 'Hopeful', emoji: '🌟' },
    { id: 'grateful', label: 'Grateful', emoji: '🙏' },
    { id: 'lonely', label: 'Lonely', emoji: '😔' },
    { id: 'peaceful', label: 'Peaceful', emoji: '☮️' }
];

// Exercise recommendations based on mood/emotions
const getRecommendedExercises = (moodScore, emotions, allExercises) => {
    if (!allExercises || allExercises.length === 0) return [];

    let recommended = [];
    let message = '';

    // Low mood (1-4) - need calming and uplifting exercises
    if (moodScore <= 4) {
        message = "We noticed you're feeling a bit low. Here are some exercises that might help lift your spirits:";
        // Prioritize breathing and meditation for low moods
        recommended = allExercises.filter(ex =>
            ex.type === 'breathing' || ex.type === 'meditation'
        );
    }
    // Medium mood (5-6) - balanced exercises
    else if (moodScore <= 6) {
        message = "Here are some exercises to help maintain and improve your mood:";
        recommended = allExercises.filter(ex =>
            ex.level === 'beginner' || ex.level === 'intermediate'
        );
    }
    // Good mood (7-10) - can handle more challenging exercises
    else {
        message = "You're feeling great! Here are some exercises to maintain your positive energy:";
        recommended = allExercises;
    }

    // Specific recommendations based on emotions
    if (emotions.includes('anxious') || emotions.includes('stressed')) {
        message = "We see you're feeling anxious or stressed. Try these calming exercises:";
        const breathingExercises = allExercises.filter(ex => ex.type === 'breathing');
        if (breathingExercises.length > 0) {
            recommended = breathingExercises;
        }
    }

    if (emotions.includes('sad') || emotions.includes('lonely')) {
        message = "Feeling down? These exercises can help bring some peace:";
        const meditationExercises = allExercises.filter(ex =>
            ex.type === 'meditation' || ex.type === 'visualization'
        );
        if (meditationExercises.length > 0) {
            recommended = meditationExercises;
        }
    }

    if (emotions.includes('angry')) {
        message = "Take a moment to calm down with these breathing exercises:";
        const breathingExercises = allExercises.filter(ex => ex.type === 'breathing');
        if (breathingExercises.length > 0) {
            recommended = breathingExercises;
        }
    }

    if (emotions.includes('tired')) {
        message = "Feeling tired? Try these gentle, rejuvenating exercises:";
        const gentleExercises = allExercises.filter(ex =>
            ex.level === 'beginner' && ex.duration <= 5
        );
        if (gentleExercises.length > 0) {
            recommended = gentleExercises;
        }
    }

    // Limit to 3 exercises and ensure no duplicates
    const uniqueRecommended = [...new Map(recommended.map(ex => [ex._id, ex])).values()];
    return {
        exercises: uniqueRecommended.slice(0, 3),
        message
    };
};

const MoodPage = () => {
    const dispatch = useDispatch();
    const { moods, stats, isLoading, pagination } = useSelector((state) => state.mood);
    const { exercises } = useSelector((state) => state.mindfulness);

    const [moodScore, setMoodScore] = useState(5);
    const [selectedEmotions, setSelectedEmotions] = useState([]);
    const [note, setNote] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [showRecommendations, setShowRecommendations] = useState(false);
    const [recommendations, setRecommendations] = useState({ exercises: [], message: '' });

    // Exercise modal and timer state
    const [selectedExercise, setSelectedExercise] = useState(null);
    const [showExerciseModal, setShowExerciseModal] = useState(false);
    const [isTimerActive, setIsTimerActive] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        dispatch(getMoods({ limit: 20 }));
        dispatch(getMoodStats(7));
        dispatch(getExercises());
    }, [dispatch]);

    // Timer effect
    useEffect(() => {
        if (isTimerActive && timeRemaining > 0) {
            timerRef.current = setInterval(() => {
                setTimeRemaining((prev) => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        setIsTimerActive(false);
                        setIsCompleted(true);
                        setShowConfetti(true); // Trigger confetti
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [isTimerActive]);

    const handleEmotionToggle = (emotionId) => {
        setSelectedEmotions((prev) =>
            prev.includes(emotionId)
                ? prev.filter((e) => e !== emotionId)
                : [...prev, emotionId]
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch(createMood({
            moodScore,
            emotions: selectedEmotions,
            note
        })).then(() => {
            // Get recommended exercises based on the logged mood
            const recs = getRecommendedExercises(moodScore, selectedEmotions, exercises);
            setRecommendations(recs);
            setShowRecommendations(true);

            // Update streak and check for achievements
            dispatch(updateStreak()).then(() => {
                // Refresh progress for profile page
                dispatch(getProgress());
                // Refresh user data to get updated goals
                dispatch(getMe());
            });

            // Reset form
            setMoodScore(5);
            setSelectedEmotions([]);
            setNote('');
            setShowForm(false);
            dispatch(getMoodStats(7));
        });
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this mood entry?')) {
            dispatch(deleteMood(id)).then(() => {
                dispatch(getMoodStats(7));
            });
        }
    };

    const getMoodEmoji = (score) => {
        if (score >= 8) return '😊';
        if (score >= 6) return '🙂';
        if (score >= 4) return '😐';
        if (score >= 2) return '😔';
        return '😢';
    };

    const getMoodColor = (score) => {
        if (score >= 8) return '#10b981';
        if (score >= 6) return '#22c55e';
        if (score >= 4) return '#eab308';
        if (score >= 2) return '#f97316';
        return '#ef4444';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'breathing': return '🌬️';
            case 'meditation': return '🧘';
            case 'visualization': return '🌈';
            case 'yoga': return '🧘‍♀️';
            case 'stretching': return '🤸';
            default: return '✨';
        }
    };

    // Exercise modal functions
    const openExercise = (exercise) => {
        setSelectedExercise(exercise);
        setShowExerciseModal(true);
        setIsTimerActive(false);
        setTimeRemaining(0);
        setCurrentStep(0);
        setIsCompleted(false);
    };

    const closeExerciseModal = () => {
        setShowExerciseModal(false);
        setSelectedExercise(null);
        setIsTimerActive(false);
        setTimeRemaining(0);
        setCurrentStep(0);
        setIsCompleted(false);
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
    };

    const startExercise = () => {
        if (selectedExercise) {
            setTimeRemaining(selectedExercise.duration * 60);
            setIsTimerActive(true);
            setCurrentStep(0);
            setIsCompleted(false);
        }
    };

    const pauseExercise = () => {
        setIsTimerActive(false);
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const resumeExercise = () => setIsTimerActive(true);

    const nextStep = () => {
        if (selectedExercise?.instructions && currentStep < selectedExercise.instructions.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep(prev => prev - 1);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getProgress = () => {
        if (!selectedExercise) return 0;
        const total = selectedExercise.duration * 60;
        return ((total - timeRemaining) / total) * 100;
    };

    // Compliments for completion
    const COMPLIMENTS = [
        "🌟 You're doing amazing! Your mind thanks you.",
        "💪 What a powerful step toward inner peace!",
        "✨ You showed up for yourself today. That's incredible!",
        "🌿 Take a moment to appreciate your growth.",
        "🌈 You're building a healthier, happier you!",
        "🙏 Your dedication to self-care is inspiring!",
        "🌸 Every exercise brings more calm into your life.",
        "🔥 You're on fire! Keep up the amazing work!"
    ];

    const getRandomCompliment = () => {
        return COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)];
    };

    const getNextExercise = () => {
        if (!selectedExercise || !recommendations.exercises) return null;
        const currentIndex = recommendations.exercises.findIndex(ex => ex._id === selectedExercise._id);
        if (currentIndex >= 0 && currentIndex < recommendations.exercises.length - 1) {
            return recommendations.exercises[currentIndex + 1];
        }
        return null;
    };

    const startNextExercise = () => {
        const nextEx = getNextExercise();
        if (nextEx) {
            openExercise(nextEx);
        }
    };

    return (
        <div className="mood-page">
            <Confetti active={showConfetti} />
            <header className="page-header">
                <div>
                    <h1>Mood Tracking</h1>
                    <p>Monitor your emotional patterns and identify triggers</p>
                </div>
                <Button onClick={() => { setShowForm(!showForm); setShowRecommendations(false); }}>
                    {showForm ? 'Cancel' : '+ Log Mood'}
                </Button>
            </header>

            {/* Exercise Recommendations */}
            {showRecommendations && recommendations.exercises.length > 0 && (
                <Card className="recommendations-card">
                    <div className="recommendations-header">
                        <span className="recommendations-icon">✨</span>
                        <h2>Recommended Exercises for You</h2>
                        <button
                            className="recommendations-close"
                            onClick={() => setShowRecommendations(false)}
                        >
                            ×
                        </button>
                    </div>
                    <p className="recommendations-message">{recommendations.message}</p>
                    <div className="recommendations-grid">
                        {recommendations.exercises.map((exercise) => (
                            <div
                                key={exercise._id}
                                className="recommendation-card"
                                onClick={() => openExercise(exercise)}
                                style={{ cursor: 'pointer' }}
                            >
                                <span className="recommendation-icon">{getTypeIcon(exercise.type)}</span>
                                <div className="recommendation-content">
                                    <h3>{exercise.title}</h3>
                                    <p>{exercise.description?.substring(0, 60)}...</p>
                                    <span className="recommendation-duration">⏱️ {exercise.duration} min</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="recommendations-footer">
                        <Link to="/exercises" className="see-all-link">
                            See all exercises →
                        </Link>
                    </div>
                </Card>
            )}

            {showForm && (
                <Card className="mood-form-card">
                    <form onSubmit={handleSubmit} className="mood-form">
                        <div className="form-section">
                            <label className="form-section-label">How are you feeling? (1-10)</label>
                            <div className="mood-slider-container">
                                <span className="mood-slider-emoji">{getMoodEmoji(moodScore)}</span>
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    value={moodScore}
                                    onChange={(e) => setMoodScore(parseInt(e.target.value))}
                                    className="mood-slider"
                                    style={{ '--slider-color': getMoodColor(moodScore) }}
                                />
                                <span className="mood-slider-value">{moodScore}</span>
                            </div>
                        </div>

                        <div className="form-section">
                            <label className="form-section-label">Select emotions you're experiencing</label>
                            <div className="emotions-grid">
                                {EMOTIONS.map((emotion) => (
                                    <button
                                        key={emotion.id}
                                        type="button"
                                        className={`emotion-chip ${selectedEmotions.includes(emotion.id) ? 'selected' : ''}`}
                                        onClick={() => handleEmotionToggle(emotion.id)}
                                    >
                                        <span>{emotion.emoji}</span>
                                        <span>{emotion.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-section">
                            <label htmlFor="note" className="form-section-label">Add a note (optional)</label>
                            <textarea
                                id="note"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="What's on your mind?"
                                className="mood-note"
                                rows={3}
                                maxLength={500}
                            />
                            <span className="note-counter">{note.length}/500</span>
                        </div>

                        <Button type="submit" loading={isLoading} fullWidth>
                            Save Mood Entry
                        </Button>
                    </form>
                </Card>
            )}

            <div className="mood-content">
                {/* Stats */}
                {stats && (
                    <Card className="stats-card">
                        <h2>Your Week at a Glance</h2>
                        <div className="stats-grid">
                            <div className="stat-item">
                                <span className="stat-emoji">{getMoodEmoji(stats.averageMood)}</span>
                                <span className="stat-value">{stats.averageMood}</span>
                                <span className="stat-label">Average Mood</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">{stats.totalEntries}</span>
                                <span className="stat-label">Entries</span>
                            </div>
                            {stats.emotionCounts && Object.keys(stats.emotionCounts).length > 0 && (
                                <div className="stat-item emotions-stat">
                                    <span className="stat-label">Top Emotions</span>
                                    <div className="top-emotions">
                                        {Object.entries(stats.emotionCounts)
                                            .sort((a, b) => b[1] - a[1])
                                            .slice(0, 3)
                                            .map(([emotion, count]) => {
                                                const emotionData = EMOTIONS.find(e => e.id === emotion);
                                                return (
                                                    <span key={emotion} className="top-emotion">
                                                        {emotionData?.emoji} {count}
                                                    </span>
                                                );
                                            })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Card>
                )}

                {/* History */}
                <Card className="history-card">
                    <div className="history-header">
                        <h2>Mood History</h2>
                        {moods.length > 0 && (
                            <button
                                className="clear-history-btn"
                                onClick={() => {
                                    if (window.confirm('Are you sure you want to clear all mood history? This cannot be undone.')) {
                                        dispatch(clearAllMoods());
                                    }
                                }}
                            >
                                🗑️ Clear All
                            </button>
                        )}
                    </div>
                    {moods.length > 0 ? (
                        <div className="mood-history">
                            {moods.map((mood) => (
                                <div key={mood._id} className="mood-entry">
                                    <div className="mood-entry-header">
                                        <span
                                            className="mood-entry-score"
                                            style={{ background: getMoodColor(mood.moodScore) }}
                                        >
                                            {getMoodEmoji(mood.moodScore)} {mood.moodScore}
                                        </span>
                                        <span className="mood-entry-date">{formatDate(mood.createdAt)}</span>
                                        <button
                                            className="mood-entry-delete"
                                            onClick={() => handleDelete(mood._id)}
                                            aria-label="Delete entry"
                                        >
                                            ×
                                        </button>
                                    </div>
                                    {mood.emotions.length > 0 && (
                                        <div className="mood-entry-emotions">
                                            {mood.emotions.map((emotionId) => {
                                                const emotion = EMOTIONS.find(e => e.id === emotionId);
                                                return (
                                                    <span key={emotionId} className="mood-entry-emotion">
                                                        {emotion?.emoji} {emotion?.label}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    )}
                                    {mood.note && <p className="mood-entry-note">{mood.note}</p>}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-state">No mood entries yet. Start tracking your emotions!</p>
                    )}
                </Card>
            </div>

            {/* Exercise Modal with Timer */}
            {showExerciseModal && selectedExercise && (
                <div className="modal-overlay" onClick={closeExerciseModal}>
                    <div className="modal exercise-modal" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={closeExerciseModal}>×</button>

                        {!isTimerActive && !isCompleted && timeRemaining === 0 ? (
                            // Pre-start view
                            <>
                                <div className="modal-header">
                                    <span className="modal-icon">{getTypeIcon(selectedExercise.type)}</span>
                                    <h2>{selectedExercise.title}</h2>
                                    <div className="modal-meta">
                                        <span>⏱️ {selectedExercise.duration} minutes</span>
                                        <span className="exercise-level-badge">{selectedExercise.level}</span>
                                    </div>
                                </div>

                                <div className="modal-body">
                                    <p className="modal-description">{selectedExercise.description}</p>

                                    {selectedExercise.instructions && selectedExercise.instructions.length > 0 && (
                                        <div className="instructions">
                                            <h3>Instructions</h3>
                                            <ol className="instructions-list">
                                                {selectedExercise.instructions.map((instruction) => (
                                                    <li key={instruction.step}>{instruction.text}</li>
                                                ))}
                                            </ol>
                                        </div>
                                    )}
                                </div>

                                <div className="modal-footer">
                                    <Button onClick={closeExerciseModal} variant="outline">Close</Button>
                                    <Button onClick={startExercise}>▶️ Start Exercise</Button>
                                </div>
                            </>
                        ) : isCompleted ? (
                            // Completed view
                            <div className="timer-view">
                                <div className="completion-celebration">
                                    <div className="completion-icon">🎉</div>
                                    <h2>Exercise Complete!</h2>
                                    <p className="completion-compliment">{getRandomCompliment()}</p>
                                    <div className="completion-stats">
                                        <div className="completion-stat">
                                            <span className="stat-value">{selectedExercise.duration}</span>
                                            <span className="stat-label">Minutes</span>
                                        </div>
                                        <div className="completion-stat">
                                            <span className="stat-value">{selectedExercise.instructions?.length || 0}</span>
                                            <span className="stat-label">Steps</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer completion-footer">
                                    <Button onClick={closeExerciseModal} variant="outline">Done</Button>
                                    <Button onClick={startExercise} variant="outline">🔄 Restart</Button>
                                    {getNextExercise() && (
                                        <Button onClick={startNextExercise}>➡️ Next Exercise</Button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // Active timer view
                            <div className="timer-view">
                                <div className="timer-header">
                                    <span className="timer-icon">{getTypeIcon(selectedExercise.type)}</span>
                                    <h2>{selectedExercise.title}</h2>
                                </div>

                                <div className="timer-display">
                                    <div className="timer-circle">
                                        <svg className="timer-svg" viewBox="0 0 120 120">
                                            <circle className="timer-bg" cx="60" cy="60" r="54" />
                                            <circle
                                                className="timer-progress"
                                                cx="60"
                                                cy="60"
                                                r="54"
                                                style={{
                                                    strokeDasharray: `${2 * Math.PI * 54}`,
                                                    strokeDashoffset: `${2 * Math.PI * 54 * (1 - getProgress() / 100)}`
                                                }}
                                            />
                                        </svg>
                                        <div className="timer-time">{formatTime(timeRemaining)}</div>
                                    </div>
                                    <p className="timer-status">
                                        {isTimerActive ? '🧘 In Progress...' : '⏸️ Paused'}
                                    </p>
                                </div>

                                {selectedExercise.instructions && selectedExercise.instructions.length > 0 && (
                                    <div className="current-instruction">
                                        <div className="instruction-nav">
                                            <button className="step-btn" onClick={prevStep} disabled={currentStep === 0}>
                                                ← Prev
                                            </button>
                                            <span className="step-counter">
                                                Step {currentStep + 1} of {selectedExercise.instructions.length}
                                            </span>
                                            <button className="step-btn" onClick={nextStep} disabled={currentStep === selectedExercise.instructions.length - 1}>
                                                Next →
                                            </button>
                                        </div>
                                        <p className="instruction-text">
                                            {selectedExercise.instructions[currentStep]?.text}
                                        </p>
                                    </div>
                                )}

                                <div className="timer-controls">
                                    {isTimerActive ? (
                                        <Button onClick={pauseExercise} variant="outline">⏸️ Pause</Button>
                                    ) : (
                                        <Button onClick={resumeExercise}>▶️ Resume</Button>
                                    )}
                                    <Button onClick={closeExerciseModal} variant="outline">⏹️ Stop</Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MoodPage;
