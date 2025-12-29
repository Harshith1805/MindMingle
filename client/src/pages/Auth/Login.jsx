import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, reset } from '../../features/auth/authSlice';
import Button from '../../components/Common/Button';
import './Auth.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState({});

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

    useEffect(() => {
        if (isSuccess) {
            navigate('/dashboard');
        }
        return () => {
            dispatch(reset());
        };
    }, [isSuccess, navigate, dispatch]);

    const validateForm = () => {
        const newErrors = {};
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            dispatch(login(formData));
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <h1 className="auth-logo"><span className="brand-text"><span className="brand-mind">Mind</span><span className="brand-mingle">Mingle</span></span></h1>
                    <p className="auth-subtitle">Welcome back! Sign in to continue your wellness journey.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    {isError && (
                        <div className="auth-error" role="alert">
                            {message}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="email" className="form-label">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            className={`form-input ${errors.email ? 'error' : ''}`}
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            aria-describedby={errors.email ? 'email-error' : undefined}
                        />
                        {errors.email && (
                            <span id="email-error" className="form-error">{errors.email}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            className={`form-input ${errors.password ? 'error' : ''}`}
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            aria-describedby={errors.password ? 'password-error' : undefined}
                        />
                        {errors.password && (
                            <span id="password-error" className="form-error">{errors.password}</span>
                        )}
                    </div>

                    <Button type="submit" fullWidth loading={isLoading}>
                        Sign In
                    </Button>
                </form>

                <p className="auth-footer">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="auth-link">Sign up</Link>
                </p>
            </div>

            <div className="auth-decoration">
                <div className="floating-elements">
                    <span className="leaf" style={{ top: '5%', right: '25%' }}>🧘</span>
                    <span className="leaf" style={{ top: '22%', left: '8%', animationDelay: '3s' }}>🌿</span>
                    <span className="leaf" style={{ top: '40%', right: '5%', animationDelay: '6s' }}>🤸</span>
                    <span className="leaf" style={{ top: '55%', left: '20%', animationDelay: '2s' }}>🧘‍♀️</span>
                    <span className="leaf" style={{ top: '75%', right: '18%', animationDelay: '5s' }}>🍃</span>
                    <span className="leaf" style={{ bottom: '8%', left: '6%', animationDelay: '4s' }}>🙏</span>
                </div>
                <span className="corner-plant top-left">🌱</span>
                <span className="corner-plant bottom-right">🧘‍♂️</span>
                <div className="auth-decoration-content">
                    <h2>Find Your Inner Peace</h2>
                    <p>Track your mood, practice mindfulness, and connect with supportive peers.</p>
                    <div className="auth-illustration"></div>
                    <div className="auth-stats">
                        <div className="auth-stat-badge">
                            <span className="number">26+</span>
                            <span className="label">Exercises</span>
                        </div>
                        <div className="auth-stat-badge">
                            <span className="number">5K+</span>
                            <span className="label">Active Users</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
