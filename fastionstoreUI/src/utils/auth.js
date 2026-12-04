import { emitTabEvent } from "./tabSync";

export const getStoredUser = () => {
    try {
        return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
        return null;
    }
};

export const getUser = getStoredUser;

export const getUserRole = () => {
    const user = getStoredUser();
    return localStorage.getItem('role') || user?.role || '';
};

export const isLoggedIn = () => Boolean(localStorage.getItem('token'));

export const isAdminUser = () => getUserRole().toLowerCase() === 'admin';

export const setAuth = ({ token, user }) => {
    if (token) localStorage.setItem('token', token);
    if (user) {
        localStorage.setItem('user', JSON.stringify(user));
        if (user.role) localStorage.setItem('role', user.role);
    }
    window.dispatchEvent(new Event('authChange'));
    emitTabEvent('AUTH_LOGIN', { user: user || null });
};

export const clearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    localStorage.removeItem('isAdmin');
    window.dispatchEvent(new Event('authChange'));
    emitTabEvent('AUTH_LOGOUT');
};
