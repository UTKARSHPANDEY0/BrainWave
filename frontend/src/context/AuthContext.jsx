import React, { createContext, useState, useContext, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('site_token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            // Validate token or just set state (simple version)
            // Ideally call /users/me
            setUser({ email: "user@example.com" }); // Placeholder until we have /me endpoint
        }
        setLoading(false);
    }, [token]);

    const login = async (email, password) => {
        const data = await api.login(email, password);
        localStorage.setItem('site_token', data.access_token);
        setToken(data.access_token);
        setUser({ email });
    };

    const register = async (email, password) => {
        await api.register(email, password);
        // Auto login after register
        await login(email, password);
    };

    const logout = () => {
        localStorage.removeItem('site_token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
