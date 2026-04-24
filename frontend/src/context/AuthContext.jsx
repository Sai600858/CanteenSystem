import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { AuthContext, getStoredUser } from './useAuthHook';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(getStoredUser());

    useEffect(() => {
        // Check if user is authenticated by making a request to /me endpoint
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            // This will automatically include cookies if they exist
            const response = await api.get('/auth/me');
            // If we get here, user is authenticated
            // User data should be stored in localStorage for UI state
            const storedUser = getStoredUser();
            if (storedUser) {
                setUser(storedUser);
            }
        } catch (error) {
            // User is not authenticated, clear any stored data
            localStorage.removeItem('user');
            setUser(null);
        }
    };

    const login = async (username, password) => {
        const res = await api.post('/auth/login', { username, password });
        const data = res.data;

        // Store user data in localStorage for UI state (no tokens)
        const userData = {
            username: data.username,
            role: data.role,
            departmentId: data.departmentId,
            departmentName: data.departmentName
        };

        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return userData;
    };

    const logout = async () => {
        try {
            // Call logout endpoint to clear server-side session
            await api.post('/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear local storage regardless of server response
            localStorage.removeItem('user');
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, checkAuthStatus }}>
            {children}
        </AuthContext.Provider>
    );
};
