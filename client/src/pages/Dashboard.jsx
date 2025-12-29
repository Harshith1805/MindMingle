import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getMoods, getMoodStats } from '../features/mood/moodSlice';
import { getExercises, seedExercises } from '../features/mindfulness/mindfulnessSlice';
import { getRooms, seedRooms } from '../features/peerSupport/peerSupportSlice';
import { getReminders } from '../features/reminders/remindersSlice';
import Card from '../components/Common/Card';
import ReminderWidget from '../components/Reminders/ReminderWidget';
import './Dashboard.css';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { moods, stats } = useSelector((state) => state.mood);
    const { exercises } = useSelector((state) => state.mindfulness);
    const { rooms } = useSelector((state) => state.peerSupport);
    const { reminders } = useSelector((state) => state.reminders);

    // Track if we've already attempted to seed
    const hasSeeded = useRef(false);

    useEffect(() => {
        dispatch(getMoods({ limit: 5 }));
        dispatch(getMoodStats(7));
        dispatch(getExercises());
        dispatch(getRooms());
        dispatch(getReminders());
    }, [dispatch]);

    // Seed data if empty (first time setup) - only once
    useEffect(() => {
        if (!hasSeeded.current) {
            if (exercises.length === 0) {
                dispatch(seedExercises()).then(() => {
                    dispatch(getExercises());
                });
            }
            if (rooms.length === 0) {
                dispatch(seedRooms()).then(() => {
                    dispatch(getRooms());
                });
            }
            hasSeeded.current = true;
        }
    }, [exercises.length, rooms.length, dispatch]);

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    const getMoodEmoji = (score) => {
        if (score >= 8) return '😊';
        if (score >= 6) return '🙂';
        if (score >= 4) return '😐';
        if (score >= 2) return '😔';
        return '😢';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getMotivationalQuote = () => {
        const quotes = [
            { text: "Take a deep breath. You are exactly where you need to be.", author: "MindMingle" },
            { text: "Small steps every day lead to big changes over time.", author: "Unknown" },
            { text: "Your mental health is a priority. Your happiness is essential.", author: "Unknown" },
            { text: "Be gentle with yourself. You're doing the best you can.", author: "Unknown" },
            { text: "Every moment is a fresh beginning.", author: "T.S. Eliot" }
        ];
        const today = new Date().getDate();
        return quotes[today % quotes.length];
    };

    const quote = getMotivationalQuote();
    const activeReminders = reminders?.filter(r => r.isActive)?.length || 0;

    return (
        <div className="dashboard">
            <div className="dashboard-content">
                {/* Header with Welcome */}
                <header className="dashboard-header">
                    <div className="dashboard-welcome">
                        <div className="welcome-avatar">
                            👤
                        </div>
                        <div className="welcome-text">
                            <h1>{getGreeting()}, {user?.username}! 👋</h1>
                            <p>How are you feeling today? Take a moment to check in with yourself.</p>
                        </div>
                    </div>
                    <Link to="/mood" className="dashboard-quick-action">
                        <span>Log Mood</span>
                        <span className="icon">+</span>
                    </Link>
                </header>

                {/* Quick Stats Row */}
                <div className="quick-stats-row">
                    <div className="quick-stat">
                        <div className="quick-stat-icon mood">
                            {stats ? getMoodEmoji(stats.averageMood) : '📊'}
                        </div>
                        <div className="quick-stat-info">
                            <span className="quick-stat-value">{stats?.averageMood || '--'}</span>
                            <span className="quick-stat-label">Avg Mood (7d)</span>
                        </div>
                    </div>
                    <div className="quick-stat">
                        <div className="quick-stat-icon exercises">🧘</div>
                        <div className="quick-stat-info">
                            <span className="quick-stat-value">{exercises.length}</span>
                            <span className="quick-stat-label">Exercises</span>
                        </div>
                    </div>
                    <div className="quick-stat">
                        <div className="quick-stat-icon community">💬</div>
                        <div className="quick-stat-info">
                            <span className="quick-stat-value">{rooms.length}</span>
                            <span className="quick-stat-label">Communities</span>
                        </div>
                    </div>
                    <div className="quick-stat">
                        <div className="quick-stat-icon streak">⏰</div>
                        <div className="quick-stat-info">
                            <span className="quick-stat-value">{activeReminders}</span>
                            <span className="quick-stat-label">Active Reminders</span>
                        </div>
                    </div>
                </div>

                {/* Dashboard Grid */}
                <div className="dashboard-grid">
                    {/* Mood Overview */}
                    <Card className="dashboard-card mood-card">
                        <div className="card-header">
                            <h2>Mood Overview</h2>
                            <Link to="/mood" className="card-link">View All →</Link>
                        </div>
                        {stats && (
                            <div className="mood-stats">
                                <div className="mood-stat">
                                    <span className="mood-stat-emoji">{getMoodEmoji(stats.averageMood)}</span>
                                    <span className="mood-stat-value">{stats.averageMood}</span>
                                    <span className="mood-stat-label">Avg. Mood (7 days)</span>
                                </div>
                                <div className="mood-stat">
                                    <span className="mood-stat-value">{stats.totalEntries}</span>
                                    <span className="mood-stat-label">Total Entries</span>
                                </div>
                            </div>
                        )}
                        {moods.length > 0 ? (
                            <div className="mood-recent">
                                <h3>Recent Entries</h3>
                                <ul className="mood-list">
                                    {moods.slice(0, 3).map((mood) => (
                                        <li key={mood._id} className="mood-item">
                                            <span className="mood-emoji">{getMoodEmoji(mood.moodScore)}</span>
                                            <span className="mood-score">{mood.moodScore}/10</span>
                                            <span className="mood-date">{formatDate(mood.createdAt)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <div className="empty-state">
                                <div className="empty-state-icon">📝</div>
                                <p>No mood entries yet. Start tracking!</p>
                            </div>
                        )}
                    </Card>

                    {/* Quick Exercises */}
                    <Card className="dashboard-card exercises-card">
                        <div className="card-header">
                            <h2>Quick Exercises</h2>
                            <Link to="/exercises" className="card-link">Browse All →</Link>
                        </div>
                        {exercises.length > 0 ? (
                            <div className="exercise-grid">
                                {exercises.slice(0, 3).map((exercise) => (
                                    <Link
                                        key={exercise._id}
                                        to="/exercises"
                                        className="exercise-mini-card"
                                    >
                                        <span className="exercise-icon">
                                            {exercise.type === 'breathing' && '🌬️'}
                                            {exercise.type === 'meditation' && '🧘'}
                                            {exercise.type === 'visualization' && '🌈'}
                                            {exercise.type === 'yoga' && '🧘‍♀️'}
                                            {exercise.type === 'stretching' && '🤸'}
                                        </span>
                                        <span className="exercise-title">{exercise.title}</span>
                                        <span className="exercise-duration">{exercise.duration} min</span>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <div className="empty-state-icon">🧘‍♀️</div>
                                <p>Loading exercises...</p>
                            </div>
                        )}
                    </Card>

                    {/* Community */}
                    <Card className="dashboard-card community-card">
                        <div className="card-header">
                            <h2>Peer Support</h2>
                            <Link to="/peer-support" className="card-link">Join Chat →</Link>
                        </div>
                        <p className="community-desc">
                            Connect anonymously with others who understand what you're going through.
                        </p>
                        {rooms.length > 0 && (
                            <div className="room-tags">
                                {rooms.slice(0, 4).map((room) => (
                                    <Link
                                        key={room._id}
                                        to="/peer-support"
                                        className="room-tag"
                                    >
                                        {room.name}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </Card>

                    {/* Reminders */}
                    <Card className="dashboard-card reminders-card">
                        <div className="card-header">
                            <h2>Your Reminders</h2>
                        </div>
                        <ReminderWidget compact />
                    </Card>
                </div>

                {/* Daily Motivation Quote */}
                <div className="daily-quote">
                    <p>{quote.text}</p>
                    <cite>— {quote.author}</cite>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
