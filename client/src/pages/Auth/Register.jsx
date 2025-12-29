import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register, reset } from '../../features/auth/authSlice';
import Button from '../../components/Common/Button';
import './Auth.css';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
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

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        } else if (formData.username.length < 2) {
            newErrors.username = 'Username must be at least 2 characters';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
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
            dispatch(register({
                username: formData.username,
                email: formData.email,
                password: formData.password
            }));
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <h1 className="auth-logo"><span className="brand-text"><span className="brand-mind">Mind</span><span className="brand-mingle">Mingle</span></span></h1>
                    <p className="auth-subtitle">Start your journey to better mental wellness today.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    {isError && (
                        <div className="auth-error" role="alert">
                            {message}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="username" className="form-label">Username</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            className={`form-input ${errors.username ? 'error' : ''}`}
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Choose a username"
                            aria-describedby={errors.username ? 'username-error' : undefined}
                        />
                        {errors.username && (
                            <span id="username-error" className="form-error">{errors.username}</span>
                        )}
                    </div>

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
                            placeholder="Create a password"
                            aria-describedby={errors.password ? 'password-error' : undefined}
                        />
                        {errors.password && (
                            <span id="password-error" className="form-error">{errors.password}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm your password"
                            aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                        />
                        {errors.confirmPassword && (
                            <span id="confirmPassword-error" className="form-error">{errors.confirmPassword}</span>
                        )}
                    </div>

                    <Button type="submit" fullWidth loading={isLoading}>
                        Create Account
                    </Button>
                </form>

                <p className="auth-footer">
                    Already have an account?{' '}
                    <Link to="/login" className="auth-link">Sign in</Link>
                </p>
            </div>

            <div className="auth-decoration">
                <div className="floating-elements">
                    <span className="leaf" style={{ top: '8%', left: '18%' }}>🧘‍♂️</span>
                    <span className="leaf" style={{ top: '25%', right: '6%', animationDelay: '4s' }}>🌿</span>
                    <span className="leaf" style={{ top: '45%', left: '5%', animationDelay: '2s' }}>🤸‍♀️</span>
                    <span className="leaf" style={{ top: '60%', right: '22%', animationDelay: '6s' }}>🧘</span>
                    <span className="leaf" style={{ top: '78%', left: '15%', animationDelay: '3s' }}>🍃</span>
                    <span className="leaf" style={{ bottom: '5%', right: '8%', animationDelay: '5s' }}>🙏</span>
                </div>
                <span className="corner-plant top-left">🌱</span>
                <span className="corner-plant bottom-right">🧘‍♀️</span>
                <div className="auth-decoration-content">
                    <h2>Your Wellness Journey Starts Here</h2>
                    <p>Join thousands of users improving their mental health with MindMingle.</p>
                    <div className="auth-illustration"></div>
                    <div className="auth-stats">
                        <div className="auth-stat-badge">
                            <span className="number">42+</span>
                            <span className="label">Communities</span>
                        </div>
                        <div className="auth-stat-badge">
                            <span className="number">10K+</span>
                            <span className="label">Users</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
