import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { isAdminUser, isLoggedIn } from '../utils/auth';
import { subscribeTabEvents } from '../utils/tabSync';

const readAuth = () => ({ loggedIn: isLoggedIn(), admin: isAdminUser() });

const AdminRoute = ({ children }) => {
    const [auth, setAuth] = useState(readAuth);

    useEffect(() => {
        const sync = () => setAuth(readAuth());
        window.addEventListener('authChange', sync);
        const unsubscribe = subscribeTabEvents(
            {
                AUTH_LOGIN: sync,
                AUTH_LOGOUT: sync,
                STORAGE: sync,
            },
            { storageKeys: ['token', 'role', 'user'], onFocus: sync },
        );
        return () => {
            window.removeEventListener('authChange', sync);
            unsubscribe();
        };
    }, []);

    if (!auth.loggedIn) {
        return <Navigate to="/login" replace />;
    }

    if (!auth.admin) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
