import { Link } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
    return (
        <div className="landing-page">
            {/* Floating Decorations */}
            <div className="floating-leaves">
                <span className="leaf leaf-1">🌿</span>
                <span className="leaf leaf-2">🍃</span>
                <span className="leaf leaf-3">🌱</span>
                <span className="leaf leaf-4">🌿</span>
                <span className="leaf leaf-5">🍃</span>
                <span className="leaf leaf-6">🌱</span>
            </div>

            {/* Navigation */}
            <nav className="landing-nav">
                <div className="nav-brand">
                    <span className="brand-icon">🧠</span>
                    <span className="brand-name"><span className="brand-mind">Mind</span><span className="brand-mingle">Mingle</span></span>
                </div>
                <div className="nav-links">
                    <a href="#home" className="nav-link">Home</a>
                    <a href="#about" className="nav-link">About Us</a>
                </div>
                <div className="nav-auth-buttons">
                    <Link to="/login" className="nav-login-btn">Login</Link>
                    <Link to="/register" className="nav-signup-btn">Sign Up</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="hero-section" id="home">
                <h1 className="hero-title">Welcome to MindMingle</h1>
                <p className="hero-subtitle">Simple ways to relax your mind</p>
                <Link to="/register" className="cta-button primary">Get Started</Link>
            </section>

            {/* Ways to Relax Section */}
            <section className="relax-section" id="mindfulness">
                <div className="relax-card">
                    <div className="relax-header">
                        <span className="relax-icon">🎵</span>
                        <h2 className="relax-title">WAYS TO RELAX YOUR MIND</h2>
                        <span className="relax-icon">🧘‍♀️</span>
                    </div>
                    <div className="relax-grid">
                        <div className="relax-item">
                            <span className="relax-emoji">🎵</span>
                            <span className="relax-label">Calming Music</span>
                        </div>
                        <div className="relax-item">
                            <span className="relax-emoji">🍵</span>
                            <span className="relax-label">Drink a hot Tea</span>
                        </div>
                        <div className="relax-item">
                            <span className="relax-emoji">🌬️</span>
                            <span className="relax-label">Take a deep breath</span>
                        </div>
                        <div className="relax-item">
                            <span className="relax-emoji">🧘</span>
                            <span className="relax-label">Meditate</span>
                        </div>
                        <div className="relax-item">
                            <span className="relax-emoji">🤸</span>
                            <span className="relax-label">Stretch</span>
                        </div>
                        <div className="relax-item">
                            <span className="relax-emoji">🧘‍♀️</span>
                            <span className="relax-label">Yoga</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Calm Mind Section */}
            <section className="calm-section">
                <div className="calm-card">
                    <div className="calm-content">
                        <h2 className="calm-title">A CALM MIND<br />BEGINS HERE</h2>
                        <p className="calm-description">
                            Track your emotional wellness, join supportive communities,
                            and learn to manage stress the mindful way.
                        </p>
                        <div className="calm-buttons">
                            <Link to="/register" className="cta-button primary">Get Started</Link>
                            <Link to="/login" className="cta-button secondary">Learn More</Link>
                        </div>
                    </div>
                    <div className="calm-visual">
                        <div className="meditation-image">
                            <div className="meditation-person">🧘‍♀️</div>
                        </div>
                        <div className="stats-badges">
                            <div className="stat-badge">
                                <span className="stat-number">42+</span>
                                <span className="stat-label">Communities</span>
                            </div>
                            <div className="stat-badge">
                                <span className="stat-number">26+</span>
                                <span className="stat-label">Exercises</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Us Section */}
            <section className="about-section" id="about">
                <h2 className="about-title">About Us</h2>
                <div className="about-content">
                    <div className="about-card">
                        <div className="about-icon">🎯</div>
                        <h3 className="about-heading">Our Mission</h3>
                        <p className="about-text">
                            We believe everyone deserves access to mental wellness support.
                            MindMingle is dedicated to creating a safe, supportive space
                            where you can nurture your mental health journey.
                        </p>
                    </div>
                    <div className="about-card">
                        <div className="about-icon">💚</div>
                        <h3 className="about-heading">Our Values</h3>
                        <p className="about-text">
                            Compassion, inclusivity, and privacy are at our core.
                            We're committed to providing evidence-based tools while
                            respecting your personal journey and pace.
                        </p>
                    </div>
                    <div className="about-card">
                        <div className="about-icon">🤝</div>
                        <h3 className="about-heading">Our Community</h3>
                        <p className="about-text">
                            Join thousands of people who have found peace,
                            connection, and growth through MindMingle.
                            Together, we're building a healthier world.
                        </p>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="final-cta">
                <h2 className="cta-title">Start your journey to a calmer mind today</h2>
                <Link to="/register" className="cta-button primary large">Get Started</Link>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <p>Made with 💚 • MindMingle © 2025</p>
            </footer>
        </div>
    );
};

export default LandingPage;
