import { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import api from '../api/ApiHandlers';
import { IUser } from '@/schemes/IUser';
import { IUserProjects } from '@/schemes/IProject';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }: any) => {
    /** Авторизованный пользователь */
    const [user, setUser] = useState<IUser>(null);
    /** Проекты пользователя */
    const [projects, setProjects] = useState<IUserProjects>(null);
    /** Для контроля загрузки */
    const [loading, setLoading] = useState<boolean>(true);
    /** Триггер для повторного запроса проектов */
    const [projectTrigger, setProjectTrigger] = useState<boolean>(false);

    const getUser = () => {
        api.getUser()
            .then((user) => {
                if (user && user?.name) {
                    setUser(user);
                    setProjectTrigger(true);
                    setLoading(false);
                }
            })
            .catch(() => {
                setTimeout(() => {
                    getUser();
                }, 5000);
            });
    };

    const getProjects = (username: string) => {
        api.getProjects(username).then((projects) => {
            if (projects) setProjects(projects);
        });
    };

    useEffect(() => {
        getUser();
    }, []);

    useEffect(() => {
        setProjectTrigger(false);
        getProjects(user?.name);
    }, [projectTrigger]);

    // TODO: Функция для выхода
    const logout = async () => {
        await axios.post('/api/logout', {}, { withCredentials: true });
        setUser(null);
    };

    return <AuthContext.Provider value={{ user, projects, loading, logout, projectTrigger, setProjectTrigger }}>{children}</AuthContext.Provider>;
};
