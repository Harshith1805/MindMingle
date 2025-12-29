import { useSelector } from 'react-redux';
import AppRoutes from './routes/AppRoutes';
import Navbar from './components/Layout/Navbar';

function App() {
    const { user } = useSelector((state) => state.auth);

    return (
        <div className="app">
            {user && <Navbar />}
            <main className={user ? 'main-content' : 'main-content-full'}>
                <AppRoutes />
            </main>
        </div>
    );
}

export default App;
