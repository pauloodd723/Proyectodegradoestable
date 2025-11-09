// src/api/services/dbService.ts (CÓDIGO COMPLETO Y FINAL)
import { databases, client } from '../appwrite';
import { ID, Query, Permission, Role } from 'react-native-appwrite';
import { Config } from '../config'; 
import { deleteFile } from './storageService';
// --- CONSTANTES ---
const DATABASE_ID = Config.appwrite.databaseId; 
const COURSE_COLLECTION_ID = Config.appwrite.collections.courses;
const STUDENT_COLLECTION_ID = Config.appwrite.collections.students;
const EXAM_COLLECTION_ID = Config.appwrite.collections.exams;
const EXAM_RESULTS_COLLECTION_ID = Config.appwrite.collections.examResults;
const USER_COLLECTION_ID = Config.appwrite.collections.users;

// --- INTERFACES para Tipado ---

export interface Course {
    $id: string;
    name: string;
    teacherId: string;
}

export interface Student {
    $id: string;
    fullName: string;
    courseId: string;
    teacherId: string;
}

export interface TeacherProfile {
    $id: string; 
    userId: string; 
    age: number;
    titles: string;
    gender: string;
    courseInChargeId: string | null;
    profilePhotoId: string | null; 
}

export interface ExamResult {
    $id: string;
    studentId: string;
    examId: string;
    totalScore: number;
    iaMethodology: string;
    scanFileId: string;
    $createdAt: string; 
    $updatedAt: string;
}
export interface Exam {
    $id: string;
    name: string; // Nombre del examen (e.g., "Suma y Resta I")
    courseId: string;
    teacherId: string;
    forAllStudents: boolean;
    $createdAt: string; 
    $updatedAt: string; // Añadimos updatedAt para consistencia
}


// =========================================================================
//                             CRUD de CURSOS
// =========================================================================

export async function createCourse(courseName: string, teacherId: string): Promise<any> {
    try {
        const result = await databases.createDocument(
            DATABASE_ID, COURSE_COLLECTION_ID, ID.unique(),
            { name: courseName, teacherId: teacherId }
        );
        return result;
    } catch (error) {
        console.error('Error al crear el curso:', error);
        throw new Error('No se pudo crear el curso. Intenta de nuevo.');
    }
}

export async function getTeacherCourses(teacherId: string): Promise<any[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID, COURSE_COLLECTION_ID,
            [ Query.equal('teacherId', teacherId), Query.orderAsc('name') ]
        );
        return response.documents;
    } catch (error) {
        console.error('Error al obtener los cursos:', error);
        return [];
    }
}


// =========================================================================
//                             CRUD de ALUMNOS
// =========================================================================

export async function createStudent(studentName: string, courseId: string, teacherId: string): Promise<any> {
    try {
        const result = await databases.createDocument(
            DATABASE_ID, STUDENT_COLLECTION_ID, ID.unique(),
            { fullName: studentName, courseId: courseId, teacherId: teacherId }
        );
        return result;
    } catch (error) {
        console.error('Error al crear el alumno:', error);
        throw new Error('No se pudo crear el alumno.');
    }
}

export async function getStudentsByCourse(courseId: string): Promise<any[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID, STUDENT_COLLECTION_ID,
            [ Query.equal('courseId', courseId), Query.orderAsc('fullName') ]
        );
        return response.documents;
    } catch (error) {
        console.error('Error al obtener los alumnos:', error);
        return [];
    }
}


// =========================================================================
//                             CRUD de EXÁMENES Y RESULTADOS
// =========================================================================

/**
 * Obtiene todos los exámenes (plantillas) disponibles para un curso.
 */
export async function getExamTemplatesByCourse(courseId: string): Promise<Exam[]> { 
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            EXAM_COLLECTION_ID, 
            [Query.equal('courseId', courseId), Query.orderAsc('name')]
        );
        // CORRECCIÓN FINAL: Usamos el Double Cast (as unknown as Exam[])
        return response.documents as unknown as Exam[];
    } catch (error) {
        console.error('Error al obtener las plantillas de exámenes:', error);
        return [];
    }
}

/**
 * Crea un nuevo examen.
 */
export async function createExam(
    name: string,
    courseId: string,
    teacherId: string,
    forAllStudents: boolean = false
): Promise<any> {
    try {
        const result = await databases.createDocument(
            DATABASE_ID, EXAM_COLLECTION_ID, ID.unique(),
            { name: name, courseId: courseId, teacherId: teacherId, forAllStudents: forAllStudents }
        );
        return result;
    } catch (error) {
        console.error('Error al crear el examen:', error);
        throw new Error('No se pudo crear el examen. Intenta de nuevo.');
    }
}

/**
 * Obtiene los detalles completos del estudiante.
 */
export async function getStudentDetails(studentId: string): Promise<Student | null> {
    try {
        const student = await databases.getDocument(
            DATABASE_ID,
            STUDENT_COLLECTION_ID,
            studentId
        );
        // CORRECCIÓN: Double Cast (as unknown as Student)
        return student as unknown as Student; 
    } catch (error) {
        console.error('Error al obtener detalles del estudiante:', error);
        return null;
    }
}

/**
 * Guarda el resultado del escaneo y la lógica de la IA.
 */
export async function saveExamResult(
    examId: string,
    studentId: string,
    scanFileId: string,
    totalScore: number,
    iaMethodology: string, 
    teacherId: string // <-- El ID del docente
): Promise<any> {
    try {
        // 🚨 SOLUCIÓN DE FALLO DE PERMISOS: Eliminamos la lógica de permisos de rol y solo guardamos data.
        const result = await databases.createDocument(
            DATABASE_ID, 
            EXAM_RESULTS_COLLECTION_ID, 
            ID.unique(),
            { examId, studentId, scanFileId, totalScore, iaMethodology }
            // ❌ NO PASAMOS ARGUMENTO DE PERMISOS AQUÍ
        );
        // Ahora retorna el resultado correctamente
        return result.$id; 
    } catch (error) {
        console.error('Error al guardar el resultado del examen:', error);
        throw new Error('No se pudo guardar el resultado del examen.');
    }
}

export async function getExamResultsByStudent(studentId: string): Promise<ExamResult[]> { 
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            EXAM_RESULTS_COLLECTION_ID, 
            [
                Query.equal('studentId', studentId), 
                Query.orderDesc('$createdAt')
            ]
        );
        return response.documents as unknown as ExamResult[];
    } catch (error) {
        console.error('Error al obtener los resultados del estudiante:', error);
        return [];
    }
}
/**
 * Obtiene el resultado completo del examen por su ID.
 * @param resultId ID del documento ExamResults.
 */
export async function getSingleExamResult(resultId: string): Promise<ExamResult | null> { // <-- RENOMBRADO A SINGLE
    try {
        // Usa getDocument para obtener UN solo documento
        const result = await databases.getDocument(
            DATABASE_ID,
            EXAM_RESULTS_COLLECTION_ID, 
            resultId 
        );
        return result as unknown as ExamResult;
    } catch (error) {
        console.error('Error al obtener el resultado único:', error);
        return null;
    }
}

export async function getExamResult(resultId: string): Promise<ExamResult | null> {
    try {
        const result = await databases.getDocument(
            DATABASE_ID, 
            EXAM_RESULTS_COLLECTION_ID, 
            resultId
        );
        return result as unknown as ExamResult; 
    } catch (error) {
        return null;
    }
}
// =========================================================================
//                             CRUD de PERFIL (Users)
// =========================================================================

/**
 * Obtiene o crea el perfil extendido del docente.
 */
export async function getOrCreateProfile(userId: string, userName?: string): Promise<any> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID, USER_COLLECTION_ID,
            [Query.equal('userId', userId), Query.limit(1)]
        );

        if (response.documents.length > 0) {
            return response.documents[0] as unknown as TeacherProfile;
        }

        // Si no existe, crear uno con PERMISOS ESPECÍFICOS DEL USUARIO
        const newProfile = await databases.createDocument(
            DATABASE_ID, USER_COLLECTION_ID, ID.unique(), 
            { userId: userId, age: 0, titles: '', gender: '', courseInChargeId: null, profilePhotoId: null },
            [ Permission.read(Role.user(userId)), Permission.write(Role.user(userId)), ]
        );
        return newProfile as unknown as TeacherProfile;

    } catch (error) {
        console.error('Error al obtener/crear perfil:', error);
        throw new Error('No se pudieron cargar los datos del perfil.');
    }
}

/**
 * Elimina completamente una ficha de análisis (documento y archivo escaneado).
 * @param resultId ID del documento ExamResult a eliminar.
 * @param fileId ID del archivo de Storage asociado.
 */
    export async function deleteAnalysis(resultId: string, fileId?: string): Promise<void> {
        try {
            // 1️⃣ Eliminar el archivo escaneado primero (si existe)
            if (fileId) {
                await deleteFile(fileId);
                console.log(`Archivo ${fileId} eliminado de Storage.`);
            }

            // 2️⃣ Eliminar el documento de la base de datos
            await databases.deleteDocument(
                DATABASE_ID,
                EXAM_RESULTS_COLLECTION_ID,
                resultId
            );
            console.log(`Documento de resultado ${resultId} eliminado de DB.`);
        } catch (error) {
            console.error('Error al eliminar la ficha de análisis:', error);
            throw new Error('No se pudo eliminar el análisis. Intenta de nuevo.');
        }
    }

/**
 * Actualiza los datos del perfil del docente.
 */
export async function updateProfile(documentId: string, data: Partial<Omit<TeacherProfile, '$id'>>): Promise<TeacherProfile> {
    try {
        const result = await databases.updateDocument(
            DATABASE_ID, USER_COLLECTION_ID, documentId, data
        );
        return result as unknown as TeacherProfile;
    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        throw new Error('No se pudo guardar la información del perfil.');
    }
}