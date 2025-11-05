// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCurrentUser, loginUser, logoutUser } from '../api/services/authService';

interface AuthContextType {
    user: any | null; // Puedes tipar esto con el User de Appwrite si lo deseas
    isLoading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            try {
                const currentUser = await getCurrentUser();
                setUser(currentUser);
            } catch (error) {
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };
        checkUser();
    }, []);

    const signIn = async (email: string, password: string) => {
        await loginUser(email, password);
        const currentUser = await getCurrentUser();
        setUser(currentUser);
    };

    const signOut = async () => {
        try {
            // 1. Intenta eliminar la sesión en Appwrite (puede fallar, lo cual es normal si no hay sesión)
            await logoutUser();
            console.log("Sesión eliminada con éxito en Appwrite.");
        } catch (error) {
            // 2. Capturamos cualquier error de Appwrite, pero NO detenemos la limpieza local.
            console.warn('Fallo al eliminar sesión de Appwrite (puede ser normal si la sesión expiró).', error);
        } finally {
            // 3. CLAVE: Aseguramos que el estado local se limpia SIEMPRE.
            // Esto fuerza la recarga de AppNavigator al AuthStack.
            setUser(null); 
            console.log("Estado de usuario local limpiado. Forzando logout.");
        }
    };

    const value = { user, isLoading, signIn, signOut };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};