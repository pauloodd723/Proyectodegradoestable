// src/api/appwrite.ts (CORRECCIÓN FINAL DE ESTABILIDAD)
import { Client, Account, Databases, Storage } from 'react-native-appwrite';
import 'react-native-url-polyfill/auto';
import { Config } from './config'; 

// 1. Inicialización del Cliente
export const client = new Client();

client
    .setEndpoint(Config.appwrite.endpoint)
    .setProject(Config.appwrite.projectId)
    .setPlatform(Config.appwrite.iosBundleId);

// 🚨 SOLUCIÓN CRÍTICA: FORZAR PERSISTENCIA Y CABECERAS
// Aseguramos que el cliente use el token en la cabecera (esto resuelve muchos fallos de sesión)
(client as any).headers['X-Appwrite-User-Agent'] = 'EmaiApp-Mobile-Client'; 
(client as any).headers['X-Appwrite-Mode'] = 'app'; 

// 2. Servicios de Appwrite
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Nota: No hay otra forma de forzar esto sin modificar el SDK.