import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getProgress } from '../../features/progress/progressSlice';
import { getMe } from '../../features/auth/authSlice';
import Card from '../../components/Common/Card';
import Button from '../../components/Common/Button';
import './ProfilePage.css';

const ProfilePage = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { streak, stats, achievements } = useSelector((state) => state.progress);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        dispatch(getProgress());
        dispatch(getMe()); // Refresh user data including goals
    }, [dispatch]);

    const formatDate = (dateString) => {
        if (!dateString) return 'Never';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getProgressPercentage = (current, target) => {
        if (!target) return 0;
        return Math.min(100, Math.round((current / target) * 100));
    };

    const unlockedAchievements = achievements?.filter(a => a.unlocked) || [];

    return (
        <div className="profile-page">
            <header className="page-header">
                <div>
                    <h1>Your Profile</h1>
                    <p>View your progress, stats, and settings</p>
                </div>
            </header>

            {/* Profile Header Card */}
            <Card className="profile-header-card">
                <div className="profile-avatar">
                    <span className="avatar-emoji">🧘</span>
                </div>
                <div className="profile-info">
                    <h2>{user?.username || 'Mindful User'}</h2>
                    <p className="profile-email">{user?.email}</p>
                    <p className="profile-joined">Member since {formatDate(user?.createdAt)}</p>
                </div>
                <div className="profile-streak">
                    <span className="streak-flame">🔥</span>
                    <span className="streak-count">{streak?.current || 0}</span>
                    <span className="streak-label">Day Streak</span>
                </div>
            </Card>

            {/* Tabs */}
            <div className="profile-tabs">
                <button
                    className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    📊 Overview
                </button>
                <button
                    className={`tab-btn ${activeTab === 'goals' ? 'active' : ''}`}
                    onClick={() => setActiveTab('goals')}
                >
                    🎯 Goals
                </button>
                <button
                    className={`tab-btn ${activeTab === 'achievements' ? 'active' : ''}`}
                    onClick={() => setActiveTab('achievements')}
                >
                    🏆 Achievements
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'overview' && (
                    <div className="overview-grid">
                        <Card className="stat-card">
                            <span className="stat-icon">😊</span>
                            <span className="stat-value">{stats?.totalMoods || 0}</span>
                            <span className="stat-label">Moods Logged</span>
                        </Card>
                        <Card className="stat-card">
                            <span className="stat-icon">🧘</span>
                            <span className="stat-value">{stats?.totalExercises || 0}</span>
                            <span className="stat-label">Exercises Done</span>
                        </Card>
                        <Card className="stat-card">
                            <span className="stat-icon">💬</span>
                            <span className="stat-value">{stats?.totalMessages || 0}</span>
                            <span className="stat-label">Messages Sent</span>
                        </Card>
                        <Card className="stat-card">
                            <span className="stat-icon">🔥</span>
                            <span className="stat-value">{streak?.longest || 0}</span>
                            <span className="stat-label">Longest Streak</span>
                        </Card>
                    </div>
                )}

                {activeTab === 'goals' && (
                    <div className="goals-section">
                        <Card className="goals-card">
                            <h3>Daily Goals</h3>
                            <div className="goal-item">
                                <div className="goal-header">
                                    <span>😊 Log Moods</span>
                                    <span className="goal-progress-text">
                                        {user?.goals?.daily?.moods?.current || 0} / {user?.goals?.daily?.moods?.target || 1}
                                    </span>
                                </div>
                                <div className="goal-bar">
                                    <div
                                        className="goal-fill"
                                        style={{
                                            width: `${getProgressPercentage(
                                                user?.goals?.daily?.moods?.current || 0,
                                                user?.goals?.daily?.moods?.target || 1
                                            )}%`
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="goal-item">
                                <div className="goal-header">
                                    <span>🧘 Complete Exercises</span>
                                    <span className="goal-progress-text">
                                        {user?.goals?.daily?.exercises?.current || 0} / {user?.goals?.daily?.exercises?.target || 1}
                                    </span>
                                </div>
                                <div className="goal-bar">
                                    <div
                                        className="goal-fill"
                                        style={{
                                            width: `${getProgressPercentage(
                                                user?.goals?.daily?.exercises?.current || 0,
                                                user?.goals?.daily?.exercises?.target || 1
                                            )}%`
                                        }}
                                    />
                                </div>
                            </div>
                        </Card>

                        <Card className="goals-card">
                            <h3>Weekly Goals</h3>
                            <div className="goal-item">
                                <div className="goal-header">
                                    <span>😊 Log Moods</span>
                                    <span className="goal-progress-text">
                                        {user?.goals?.weekly?.moods?.current || 0} / {user?.goals?.weekly?.moods?.target || 5}
                                    </span>
                                </div>
                                <div className="goal-bar">
                                    <div
                                        className="goal-fill weekly"
                                        style={{
                                            width: `${getProgressPercentage(
                                                user?.goals?.weekly?.moods?.current || 0,
                                                user?.goals?.weekly?.moods?.target || 5
                                            )}%`
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="goal-item">
                                <div className="goal-header">
                                    <span>🧘 Complete Exercises</span>
                                    <span className="goal-progress-text">
                                        {user?.goals?.weekly?.exercises?.current || 0} / {user?.goals?.weekly?.exercises?.target || 3}
                                    </span>
                                </div>
                                <div className="goal-bar">
                                    <div
                                        className="goal-fill weekly"
                                        style={{
                                            width: `${getProgressPercentage(
                                                user?.goals?.weekly?.exercises?.current || 0,
                                                user?.goals?.weekly?.exercises?.target || 3
                                            )}%`
                                        }}
                                    />
                                </div>
                            </div>
                        </Card>
                    </div>
                )}

                {activeTab === 'achievements' && (
                    <div className="achievements-grid">
                        {achievements?.map((achievement) => (
                            <Card
                                key={achievement.id}
                                className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
                            >
                                <span className="achievement-icon">
                                    {achievement.unlocked ? achievement.icon : '🔒'}
                                </span>
                                <h4>{achievement.name}</h4>
                                <p>{achievement.description}</p>
                                {achievement.unlocked && (
                                    <span className="unlock-date">
                                        Unlocked {formatDate(achievement.unlockedAt)}
                                    </span>
                                )}
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick Links */}
            <Card className="quick-links-card">
                <h3>Quick Actions</h3>
                <div className="quick-links">
                    <Link to="/mood" className="quick-link">
                        <span>😊</span> Log Mood
                    </Link>
                    <Link to="/exercises" className="quick-link">
                        <span>🧘</span> Start Exercise
                    </Link>
                    <Link to="/progress" className="quick-link">
                        <span>📈</span> View Progress
                    </Link>
                </div>
            </Card>
        </div>
    );
};

export default ProfilePage;
