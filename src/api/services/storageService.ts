// src/api/services/storageService.ts
import { storage } from '../appwrite';
import { ID } from 'react-native-appwrite';
import { Config } from '../config';
import * as FileSystem from 'expo-file-system/legacy'; // ⚡ Legacy para Expo 54

const BUCKET_ID = Config.appwrite.buckets.mainFiles;
const APPWRITE_ENDPOINT = Config.appwrite.endpoint;
const APPWRITE_PROJECT_ID = Config.appwrite.projectId;

/**
 * Sube un archivo (imagen) al bucket de Appwrite.
 */
export async function uploadFile(fileUri: string, mimeType: string, fileName: string): Promise<string> {
    try {
        const fileInfo = await FileSystem.getInfoAsync(fileUri);

        if (!fileInfo.exists) {
            throw new Error('El archivo no existe o no se puede acceder.');
        }

        // Creamos el objeto para Appwrite
        const fileToUpload = {
            uri: fileUri,
            name: fileName,
            type: mimeType,
            size: fileInfo.size || 0,
        } as any; // ⚡ Appwrite SDK espera size

        const result = await storage.createFile(
            BUCKET_ID,
            ID.unique(),
            fileToUpload
        );

        if (!result || !result.$id) {
            throw new Error('No se pudo subir el archivo. Verifica permisos y bucket.');
        }

        return result.$id;
    } catch (error) {
        console.error('Error subiendo archivo a Appwrite:', error);
        throw error;
    }
}

/**
 * Obtiene la URL de vista del archivo
 */
export function getFilePreview(fileId: string): string {
    if (!fileId) return '';
    return `${APPWRITE_ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${fileId}/view?project=${APPWRITE_PROJECT_ID}`;
}

/**
 * Elimina un archivo del bucket
 */
export async function deleteFile(fileId: string): Promise<void> {
    try {
        await storage.deleteFile(BUCKET_ID, fileId);
    } catch (error) {
        console.warn('Error eliminando archivo:', error);
    }
}
