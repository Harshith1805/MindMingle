import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { getProgress } from '../../features/progress/progressSlice';
import Card from '../../components/Common/Card';
import './ProgressPage.css';

const ProgressPage = () => {
    const dispatch = useDispatch();
    const location = useLocation();
    const { streak, stats, chartData, achievements, isLoading } = useSelector((state) => state.progress);

    useEffect(() => {
        // Refetch progress data every time the page is visited
        dispatch(getProgress());
    }, [dispatch, location.pathname]);

    const getStreakMessage = (days) => {
        if (days === 0) return "Start your streak today!";
        if (days === 1) return "Great start! Keep going!";
        if (days < 7) return "You're building momentum!";
        if (days < 14) return "One week strong! Amazing!";
        if (days < 30) return "You're on fire! 🔥";
        return "Incredible dedication! 👑";
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    // Simple bar chart visualization
    const maxMood = 10;
    const chartWidth = chartData.length > 0 ? `${100 / Math.min(chartData.length, 14)}%` : '7%';

    return (
        <div className="progress-page">
            <header className="page-header">
                <div>
                    <h1>📊 Your Progress</h1>
                    <p>Track your wellness journey and celebrate achievements</p>
                </div>
            </header>

            {/* Streak Section */}
            <div className="streak-section">
                <Card className="streak-card">
                    <div className="streak-content">
                        <div className="streak-flame">
                            {streak.current > 0 ? '🔥' : '💫'}
                        </div>
                        <div className="streak-info">
                            <div className="streak-number">{streak.current}</div>
                            <div className="streak-label">Day Streak</div>
                            <p className="streak-message">{getStreakMessage(streak.current)}</p>
                        </div>
                    </div>
                    <div className="streak-stats">
                        <div className="streak-stat">
                            <span className="streak-stat-value">{streak.longest}</span>
                            <span className="streak-stat-label">Longest Streak</span>
                        </div>
                        <div className="streak-stat">
                            <span className="streak-stat-value">{stats.totalMoods}</span>
                            <span className="streak-stat-label">Total Check-ins</span>
                        </div>
                    </div>
                </Card>

                <Card className="quick-stats-card">
                    <h2>Quick Stats</h2>
                    <div className="quick-stats-grid">
                        <div className="quick-stat-item">
                            <span className="quick-stat-icon">😊</span>
                            <span className="quick-stat-value">{stats.totalMoods}</span>
                            <span className="quick-stat-label">Moods Logged</span>
                        </div>
                        <div className="quick-stat-item">
                            <span className="quick-stat-icon">🧘</span>
                            <span className="quick-stat-value">{stats.totalExercises}</span>
                            <span className="quick-stat-label">Exercises Done</span>
                        </div>
                        <div className="quick-stat-item">
                            <span className="quick-stat-icon">💬</span>
                            <span className="quick-stat-value">{stats.totalMessages}</span>
                            <span className="quick-stat-label">Messages Sent</span>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Mood Chart */}
            <Card className="chart-card">
                <div className="chart-header">
                    <h2>📈 Mood Trend (Last 30 Days)</h2>
                    <Link to="/mood" className="chart-link">Log Mood →</Link>
                </div>
                {chartData.length > 0 ? (
                    <div className="chart-container">
                        <div className="chart-y-axis">
                            <span>10</span>
                            <span>5</span>
                            <span>0</span>
                        </div>
                        <div className="chart-bars">
                            {chartData.slice(-14).map((day, index) => (
                                <div key={index} className="chart-bar-container" style={{ width: chartWidth }}>
                                    <div
                                        className="chart-bar"
                                        style={{
                                            height: `${(day.averageMood / maxMood) * 100}%`,
                                            background: day.averageMood >= 7
                                                ? 'linear-gradient(180deg, #22c55e, #16a34a)'
                                                : day.averageMood >= 4
                                                    ? 'linear-gradient(180deg, #eab308, #ca8a04)'
                                                    : 'linear-gradient(180deg, #ef4444, #dc2626)'
                                        }}
                                        title={`${day.averageMood} on ${formatDate(day.date)}`}
                                    >
                                        <span className="bar-value">{day.averageMood}</span>
                                    </div>
                                    <span className="chart-date">{formatDate(day.date)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="chart-empty">
                        <div className="empty-icon">📊</div>
                        <p>No mood data yet. Start logging to see your trends!</p>
                        <Link to="/mood" className="cta-button">Log Your First Mood</Link>
                    </div>
                )}
            </Card>

            {/* Achievements */}
            <Card className="achievements-card">
                <h2>🏆 Achievements</h2>
                <p className="achievements-subtitle">
                    {achievements.filter(a => a.unlocked).length} of {achievements.length} unlocked
                </p>
                <div className="achievements-grid">
                    {achievements.map((achievement) => (
                        <div
                            key={achievement.id}
                            className={`achievement-badge ${achievement.unlocked ? 'unlocked' : 'locked'}`}
                        >
                            <div className="achievement-icon">
                                {achievement.unlocked ? achievement.icon : '🔒'}
                            </div>
                            <div className="achievement-info">
                                <h3>{achievement.name}</h3>
                                <p>{achievement.description}</p>
                                {achievement.unlocked && achievement.unlockedAt && (
                                    <span className="achievement-date">
                                        Unlocked {formatDate(achievement.unlockedAt)}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default ProgressPage;
