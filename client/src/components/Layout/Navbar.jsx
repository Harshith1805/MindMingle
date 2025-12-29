import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import ThemeToggle from '../Theme/ThemeToggle';
import './Navbar.css';

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const navLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
        { path: '/mood', label: 'Mood', icon: '😊' },
        { path: '/exercises', label: 'Exercises', icon: '🧘' },
        { path: '/peer-support', label: 'Community', icon: '💬' },
        { path: '/progress', label: 'Progress', icon: '📊' },
        { path: '/profile', label: 'Profile', icon: '👤' }
    ];

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar" role="navigation" aria-label="Main navigation">
            <div className="navbar-container">
                <Link to="/dashboard" className="navbar-brand">
                    <span className="navbar-logo">🧠</span>
                    <span className="navbar-title">Mindmingle</span>
                </Link>

                <div className={`navbar-menu ${isMenuOpen ? 'is-open' : ''}`}>
                    <ul className="navbar-links">
                        {navLinks.map((link) => (
                            <li key={link.path}>
                                <Link
                                    to={link.path}
                                    className={`navbar-link ${isActive(link.path) ? 'active' : ''}`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <span className="navbar-link-icon">{link.icon}</span>
                                    <span className="navbar-link-label">{link.label}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="navbar-actions">
                        <ThemeToggle />
                        <div className="navbar-user">
                            <span className="navbar-username">{user?.username}</span>
                            <button
                                className="navbar-logout"
                                onClick={handleLogout}
                                aria-label="Logout"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>

                <button
                    className={`navbar-toggle ${isMenuOpen ? 'is-open' : ''}`}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                    aria-expanded={isMenuOpen}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
