import { useContext, createContext } from 'react';

const AuthContext = createContext(null);

export const getStoredUser = () => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
};

export const useAuth = () => useContext(AuthContext);

export { AuthContext };
