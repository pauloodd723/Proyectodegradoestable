// src/navigation/types.ts

// 1. Tipos de parámetros para el Stack de Autenticación
export type AuthStackParamList = {
    Welcome: undefined;
    Login: undefined;
    Register: undefined;
};

// 2. Tipos de parámetros para el Stack Principal del Docente
export type MainStackParamList = {
    MainMenu: undefined;
    Courses: undefined;
    Students: { courseId: string, courseName: string };
    ExamsForm: { courseId: string, courseName: string }; // Para crear un examen
    ScanExam: { examId: string, studentId: string }; // Para escanear un examen
    ProfileEdit: undefined;
    Methodology: { resultId: string };
    StudentExams: { studentId: string, studentName: string }; 
};

// 3. Tipos de Stacks de la Aplicación Global
export type RootStackParamList = {
    AuthStack: AuthStackParamList;
    MainStack: MainStackParamList;
};