import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getExercises, getExercise, setFilters, clearSelectedExercise } from '../../features/mindfulness/mindfulnessSlice';
import { completeExercise, getProgress } from '../../features/progress/progressSlice';
import { getMe } from '../../features/auth/authSlice';
import Card from '../../components/Common/Card';
import Button from '../../components/Common/Button';
import Confetti from '../../components/Common/Confetti';
import './ExercisesPage.css';

const CATEGORIES = [
    { id: 'morning', name: 'Morning Routine', icon: '🌅', description: 'Start your day right' },
    { id: 'stress-relief', name: 'Stress Relief', icon: '🌿', description: 'Find your calm' },
    { id: 'sleep', name: 'Better Sleep', icon: '🌙', description: 'Rest peacefully' },
    { id: 'focus', name: 'Focus & Clarity', icon: '🎯', description: 'Sharpen your mind' },
    { id: 'energy', name: 'Energy Boost', icon: '⚡', description: 'Recharge yourself' }
];

const ExercisesPage = () => {
    const dispatch = useDispatch();
    const { exercises, selectedExercise, filters, isLoading } = useSelector((state) => state.mindfulness);
    const [showModal, setShowModal] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);

    // Timer state
    const [isTimerActive, setIsTimerActive] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        dispatch(getExercises(filters));
    }, [dispatch, filters]);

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
                        // Update exercise completion stats
                        dispatch(completeExercise()).then(() => {
                            dispatch(getProgress());
                            // Refresh user data to get updated goals
                            dispatch(getMe());
                        });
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

    const handleFilterChange = (filterType, value) => {
        dispatch(setFilters({ [filterType]: value }));
    };

    const handleExerciseClick = (id) => {
        dispatch(getExercise(id)).then(() => {
            setShowModal(true);
            resetTimer();
        });
    };

    const closeModal = () => {
        setShowModal(false);
        dispatch(clearSelectedExercise());
        resetTimer();
    };

    const resetTimer = () => {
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
            const durationInSeconds = selectedExercise.duration * 60;
            setTimeRemaining(durationInSeconds);
            setIsTimerActive(true);
            setCurrentStep(0);
            setIsCompleted(false);
        }
    };

    const pauseExercise = () => {
        setIsTimerActive(false);
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
    };

    const resumeExercise = () => {
        setIsTimerActive(true);
    };

    const nextStep = () => {
        if (selectedExercise?.instructions && currentStep < selectedExercise.instructions.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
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

    const getLevelBadge = (level) => {
        switch (level) {
            case 'beginner': return { label: 'Beginner', color: '#22c55e' };
            case 'intermediate': return { label: 'Intermediate', color: '#f59e0b' };
            case 'advanced': return { label: 'Advanced', color: '#ef4444' };
            default: return { label: level, color: '#6b7280' };
        }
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
        if (!selectedExercise || !exercises || exercises.length === 0) return null;
        const currentIndex = exercises.findIndex(ex => ex._id === selectedExercise._id);
        if (currentIndex >= 0 && currentIndex < exercises.length - 1) {
            return exercises[currentIndex + 1];
        }
        return null;
    };

    const startNextExercise = () => {
        const nextEx = getNextExercise();
        if (nextEx) {
            dispatch(getExercise(nextEx._id)).then(() => {
                resetTimer();
            });
        }
    };

    const handleCategoryClick = (categoryId) => {
        setSelectedCategory(categoryId === selectedCategory ? null : categoryId);
        dispatch(setFilters({ ...filters, category: categoryId === selectedCategory ? 'all' : categoryId }));
    };

    return (
        <div className="exercises-page">
            <Confetti active={showConfetti} />
            <header className="page-header">
                <div>
                    <h1>Mindfulness Exercises</h1>
                    <p>Practice techniques for breathing, meditation, and visualization</p>
                </div>
            </header>

            {/* Category Cards */}
            <div className="category-cards">
                {CATEGORIES.map((category) => (
                    <div
                        key={category.id}
                        className={`category-card ${selectedCategory === category.id ? 'active' : ''}`}
                        onClick={() => handleCategoryClick(category.id)}
                    >
                        <span className="category-icon">{category.icon}</span>
                        <span className="category-name">{category.name}</span>
                        <span className="category-desc">{category.description}</span>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="filters">
                <div className="filter-group">
                    <span className="filter-label">Type:</span>
                    <div className="filter-buttons">
                        {['all', 'breathing', 'meditation', 'visualization', 'yoga', 'stretching'].map((type) => (
                            <button
                                key={type}
                                className={`filter-btn ${filters.type === type ? 'active' : ''}`}
                                onClick={() => handleFilterChange('type', type)}
                            >
                                {type === 'all' ? 'All' : `${getTypeIcon(type)} ${type.charAt(0).toUpperCase() + type.slice(1)}`}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="filter-group">
                    <span className="filter-label">Level:</span>
                    <div className="filter-buttons">
                        {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
                            <button
                                key={level}
                                className={`filter-btn ${filters.level === level ? 'active' : ''}`}
                                onClick={() => handleFilterChange('level', level)}
                            >
                                {level.charAt(0).toUpperCase() + level.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Exercises Grid */}
            {isLoading ? (
                <div className="loading-state">Loading exercises...</div>
            ) : exercises.length > 0 ? (
                <div className="exercises-grid">
                    {exercises.map((exercise) => {
                        const levelBadge = getLevelBadge(exercise.level);
                        return (
                            <Card
                                key={exercise._id}
                                className="exercise-card"
                                hoverable
                                onClick={() => handleExerciseClick(exercise._id)}
                            >
                                <div className="exercise-icon">{getTypeIcon(exercise.type)}</div>
                                <h3 className="exercise-title">{exercise.title}</h3>
                                <p className="exercise-description">{exercise.description.substring(0, 100)}...</p>
                                <div className="exercise-meta">
                                    <span className="exercise-duration">⏱️ {exercise.duration} min</span>
                                    <span
                                        className="exercise-level"
                                        style={{ background: levelBadge.color }}
                                    >
                                        {levelBadge.label}
                                    </span>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <div className="empty-state">No exercises found. Try adjusting your filters.</div>
            )}

            {/* Exercise Detail Modal with Timer */}
            {showModal && selectedExercise && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal exercise-modal" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={closeModal}>×</button>

                        {!isTimerActive && !isCompleted && timeRemaining === 0 ? (
                            // Pre-start view
                            <>
                                <div className="modal-header">
                                    <span className="modal-icon">{getTypeIcon(selectedExercise.type)}</span>
                                    <h2>{selectedExercise.title}</h2>
                                    <div className="modal-meta">
                                        <span>⏱️ {selectedExercise.duration} minutes</span>
                                        <span
                                            className="exercise-level"
                                            style={{ background: getLevelBadge(selectedExercise.level).color }}
                                        >
                                            {getLevelBadge(selectedExercise.level).label}
                                        </span>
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
                                    <Button onClick={closeModal} variant="outline">Close</Button>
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
                                    <Button onClick={closeModal} variant="outline">Done</Button>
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
                                            <circle
                                                className="timer-bg"
                                                cx="60"
                                                cy="60"
                                                r="54"
                                            />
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
                                            <button
                                                className="step-btn"
                                                onClick={prevStep}
                                                disabled={currentStep === 0}
                                            >
                                                ← Prev
                                            </button>
                                            <span className="step-counter">
                                                Step {currentStep + 1} of {selectedExercise.instructions.length}
                                            </span>
                                            <button
                                                className="step-btn"
                                                onClick={nextStep}
                                                disabled={currentStep === selectedExercise.instructions.length - 1}
                                            >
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
                                    <Button onClick={resetTimer} variant="outline">⏹️ Stop</Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExercisesPage;
