import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../../features/theme/themeSlice';
import './ThemeToggle.css';

const ThemeToggle = () => {
    const dispatch = useDispatch();
    const { mode } = useSelector((state) => state.theme);

    return (
        <button
            className="theme-toggle"
            onClick={() => dispatch(toggleTheme())}
            aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
        >
            <span className={`theme-icon ${mode === 'light' ? 'active' : ''}`}>☀️</span>
            <span className={`theme-icon ${mode === 'dark' ? 'active' : ''}`}>🌙</span>
        </button>
    );
};

export default ThemeToggle;
