import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';
import Dashboard from '../pages/Dashboard';
import MoodPage from '../pages/Mood/MoodPage';
import ExercisesPage from '../pages/Exercises/ExercisesPage';
import PeerSupportPage from '../pages/PeerSupport/PeerSupportPage';
import ProgressPage from '../pages/Progress/ProgressPage';
import ProfilePage from '../pages/Profile/ProfilePage';
import LandingPage from '../pages/Landing/LandingPage';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
    const { user } = useSelector((state) => state.auth);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

// Public Route wrapper (redirect if logged in)
const PublicRoute = ({ children }) => {
    const { user } = useSelector((state) => state.auth);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

const AppRoutes = () => {
    return (
        <Routes>
            {/* Landing Page - Public */}
            <Route
                path="/"
                element={
                    <PublicRoute>
                        <LandingPage />
                    </PublicRoute>
                }
            />

            {/* Public Routes */}
            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                }
            />
            <Route
                path="/register"
                element={
                    <PublicRoute>
                        <Register />
                    </PublicRoute>
                }
            />

            {/* Protected Routes */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/mood"
                element={
                    <ProtectedRoute>
                        <MoodPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/exercises"
                element={
                    <ProtectedRoute>
                        <ExercisesPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/peer-support"
                element={
                    <ProtectedRoute>
                        <PeerSupportPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/progress"
                element={
                    <ProtectedRoute>
                        <ProgressPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <ProfilePage />
                    </ProtectedRoute>
                }
            />

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRoutes;
