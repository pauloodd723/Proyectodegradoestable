// src/api/services/storageService.ts
import { storage } from '../appwrite';
import { ID } from 'react-native-appwrite';
import { Config } from '../config';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

const BUCKET_ID = Config.appwrite.buckets.mainFiles;
const APPWRITE_PROJECT_ID = Config.appwrite.projectId;
const APPWRITE_ENDPOINT = Config.appwrite.endpoint;

/**
 * Sube un archivo al bucket de Appwrite
 * @param fileUri URI del archivo local
 * @param mimeType tipo MIME del archivo
 * @param fileName nombre del archivo a subir
 * @returns $id del archivo subido
 */
export async function uploadFile(fileUri: string, mimeType: string, fileName: string): Promise<string> {
  try {
    // ⚡ Obtener info del archivo con legacy API
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (!fileInfo.exists) throw new Error('Archivo no encontrado en la ruta indicada.');

    const fileToUpload = {
      uri: fileUri,
      name: fileName,
      type: mimeType,
      size: fileInfo.size ?? 0, // ⚡ size obligatorio
    } as any;

    const result = await storage.createFile(BUCKET_ID, ID.unique(), fileToUpload);

    if (!result.$id) throw new Error('El servidor devolvió un resultado incompleto. Verifica permisos y sesión.');

    return result.$id;
  } catch (error) {
    console.error('Error subiendo archivo a Appwrite:', error);
    throw new Error((error as Error).message || 'No se pudo subir el archivo a Appwrite.');
  }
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

/**
 * Devuelve la URL de vista pública de un archivo
 */
export function getFilePreview(fileId: string): string {
  if (!fileId) return '';
  return `${APPWRITE_ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${fileId}/view?project=${APPWRITE_PROJECT_ID}`;
}
