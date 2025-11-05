// src/navigation/AppNavigator.tsx (COMPLETAMENTE CORREGIDO)
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, StyleSheet } from 'react-native'; 
import { useAuth } from '../contexts/AuthContext'; // Importar useAuth

// ... (Importaciones de Types y Pantallas)
import { AuthStackParamList, MainStackParamList, RootStackParamList } from './types';
import WelcomeScreen from '../screens/Auth/WelcomeScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreeen'; 
import MainMenuScreen from '../screens/Main/MainMenuScreen';
import CourseLockerScreen from '../screens/Main/CourseLockerScreen';
import StudentListScreen from '../screens/Main/StudentListScreen';
import ExamFormScreen from '../screens/Main/ExamFormScreen'; 
import ScanExamScreen from '../screens/Main/ScanExamScreen'; 
import ProfileEditScreen from '../screens/Main/ProfileEditScreen'; 
import MethodologyScreen from '../screens/AI/MethodologyScreen'; 
import StudentExamsScreen from '../screens/Main/StudentExamsScreen';
import { COLORS } from '../styles/colors';


const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

// --- Stack de Autenticación (Usuario no logueado) ---
const AuthNavigator = () => (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
        <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
        <AuthStack.Screen name="Login" component={LoginScreen} />
        <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
);

// --- Stack Principal del Docente (Usuario logueado) ---
const MainNavigator = () => (
    <MainStack.Navigator 
        screenOptions={{ 
            headerShown: true, 
            headerStyle: { backgroundColor: COLORS.PRIMARY_BROWN }, 
            headerTintColor: 'white' 
        }}
    >
        <MainStack.Screen name="MainMenu" component={MainMenuScreen} options={{ title: 'Emai-App Dashboard', headerShown: false }} />
        <MainStack.Screen name="StudentExams" component={StudentExamsScreen} options={{ title: 'Exámenes del Alumno' }} />
        <MainStack.Screen name="Courses" component={CourseLockerScreen} options={{ title: 'Mis Lockers de Cursos' }} />
        <MainStack.Screen name="Students" component={StudentListScreen} options={({ route }) => ({ title: `Alumnos de ${route.params.courseName}` })} />
        <MainStack.Screen name="ExamsForm" component={ExamFormScreen} options={{ title: 'Crear Examen' }} />
        <MainStack.Screen name="ScanExam" component={ScanExamScreen} options={{ title: 'Escanear Examen' }} />
        <MainStack.Screen name="ProfileEdit" component={ProfileEditScreen} options={{ title: 'Editar Perfil' }} />
        <MainStack.Screen name="Methodology" component={MethodologyScreen} options={{ title: 'Análisis IA' }} />
    </MainStack.Navigator>
);

// --- Navegador Raíz (Controla la Autenticación) ---
export const AppNavigator = () => {
    const { user, isLoading } = useAuth(); // Usamos el hook de autenticación

    if (isLoading) {
        // Muestra una pantalla de carga mientras se verifica el estado de Appwrite
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007BFF" />
            </View>
        );
    }

    return (
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
            {/* Si NO hay usuario (user === null), muestra la pila de autenticación */}
            {!user ? (
                <RootStack.Screen name="AuthStack" component={AuthNavigator} />
            ) : (
                // Si HAY usuario, muestra la pila principal
                <RootStack.Screen name="MainStack" component={MainNavigator} />
            )}
        </RootStack.Navigator>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});