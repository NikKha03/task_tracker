import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { AppProvider } from '../../context/AppContext';
import { authPath } from '../../api/api-path';
import LoadingPage from '../LoadingPage';

const LoginPage = ({ children }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <LoadingPage />; // Пока данные загружаются — ничего не рендерим
    if (user) return <AppProvider>{children}</AppProvider>;
};

export default LoginPage;
