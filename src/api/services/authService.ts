// src/api/services/authService.ts
import { account } from '../appwrite';
import { ID, Models } from 'react-native-appwrite';

/**
 * Define el tipo de dato para el usuario de Appwrite.
 * Usamos el tipo 'User' de Appwrite SDK.
 */
export type AppwriteUser = Models.User<Models.Preferences> | null;

/**
 * Registra un nuevo docente en Appwrite.
 * @param name Nombre completo del docente.
 * @param email Email.
 * @param password Contraseña.
 */
export async function registerUser(name: string, email: string, password: string): Promise<void> {
    try {
        // 1. Crea la cuenta de usuario en Appwrite
        await account.create(
            ID.unique(), // ID único generado por Appwrite
            email,
            password,
            name // Nombre del usuario
        );
        
        console.log('Usuario registrado con éxito:', email);
        
    } catch (error) {
        console.error('Error al registrar el usuario:', error);
        // Ajustamos el mensaje de error para dar retroalimentación útil
        throw new Error('El registro falló. Verifica el formato del email y que la contraseña cumpla los requisitos de Appwrite.');
    }
}

/**
 * Inicia sesión para el docente.
 * @param email Email del docente.
 * @param password Contraseña.
 */
export async function loginUser(email: string, password: string): Promise<void> {
    try {
        // 1. Crea una sesión (login) en Appwrite
        await account.createEmailPasswordSession(email, password);
        console.log('Sesión iniciada con éxito para:', email);
        
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        throw new Error('Credenciales incorrectas. Verifica tu email y contraseña.');
    }
}

/**
 * Obtiene la información del usuario actualmente autenticado.
 * Retorna el objeto User de Appwrite o null si no hay sesión activa.
 */
export async function getCurrentUser(): Promise<AppwriteUser> {
    try {
        // 1. Obtiene la cuenta actualmente autenticada
        const user = await account.get();
        return user;
    } catch (error) {
        // Esto es un comportamiento esperado si no hay una sesión activa.
        console.log('No hay usuario autenticado.');
        return null;
    }
}

/**
 * Cierra la sesión activa del usuario.
 */
export async function logoutUser(): Promise<void> {
    try {
        // 1. Elimina la sesión actual
        await account.deleteSession('current'); 
        console.log('Sesión cerrada con éxito.');
        
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        throw new Error('No se pudo cerrar la sesión. Intenta de nuevo.');
    }
}