// src/screens/Main/CourseLockerScreen.tsx (CÓDIGO COMPLETO FINAL)
import React, { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Button, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getCurrentUser } from '../../api/services/authService';
import { getTeacherCourses } from '../../api/services/dbService';
import { MainStackParamList } from '../../navigation/types'; 
import { COLORS } from '../../styles/colors'; 
import CourseFormModal from '../../components/CourseFormModal'; 

interface Course {
    $id: string;
    name: string;
    teacherId: string;
}

type CourseLockerScreenProps = NativeStackScreenProps<MainStackParamList, 'Courses'>;

const CourseLockerScreen: React.FC<CourseLockerScreenProps> = ({ navigation }) => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [teacherId, setTeacherId] = useState<string | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false); 

    // 1. Configurar el Header (Color Café)
    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: true,
            headerTitle: 'Gestión de Cursos',
            headerStyle: { 
                backgroundColor: COLORS.PRIMARY_BROWN, 
                height: Platform.OS === 'ios' ? 100 : 70, 
            } as any, 
            headerTintColor: COLORS.WHITE,
        });
    }, [navigation]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            navigation.replace('MainMenu' as any);
            return;
        }

        const currentTeacherId = currentUser.$id;
        setTeacherId(currentTeacherId);

        try {
            const fetchedCourses = await getTeacherCourses(currentTeacherId) as unknown as Course[];
            setCourses(fetchedCourses);
        } catch (error) {
            Alert.alert('Error de Acceso', 'No tienes permiso para ver o crear cursos. Verifica la configuración de Appwrite.');
        } finally {
            setLoading(false);
        }
    };

    // Función para manejar la actualización de la lista después de crear un curso
    const handleCourseCreated = (newCourse: Course) => {
        setCourses(prevCourses => [...prevCourses, newCourse]);
    };

    const navigateToStudents = (courseId: string, courseName: string) => {
        navigation.navigate('Students', { courseId, courseName });
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} />
                <Text style={styles.loadingText}>Cargando lockers...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Tus Cursos 📚</Text> 
            
            {/* Lista de Cursos */}
            {courses.length === 0 ? (
                <Text style={styles.emptyText}>No has creado ningún curso todavía.</Text>
            ) : (
                <FlatList
                    data={courses}
                    keyExtractor={(item) => item.$id}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            style={styles.courseCard}
                            onPress={() => navigateToStudents(item.$id, item.name)}
                        >
                            <Text style={styles.cardName}>{item.name}</Text>
                            <Text style={styles.cardAction}>Ver Alumnos →</Text>
                        </TouchableOpacity>
                    )}
                    contentContainerStyle={{ paddingBottom: 80 }}
                />
            )}
            
            {/* Botón Flotante para Abrir Modal */}
            <TouchableOpacity style={styles.fab} onPress={() => setIsModalVisible(true)}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
            
            {/* El Modal de Creación */}
            <CourseFormModal 
                isVisible={isModalVisible}
                onClose={() => setIsModalVisible(false)}
                onCourseCreated={handleCourseCreated}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.OFF_WHITE,
        padding: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.OFF_WHITE,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: COLORS.TEXT_DARK,
    },
    // Ajustado para que el título no tenga el margen del formulario
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: COLORS.PRIMARY_BROWN,
        marginBottom: 10, 
    },
    subtitle: { // Mantenemos subtitle para consistencia si lo quieres usar
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.TEXT_DARK,
        marginTop: 20,
        marginBottom: 10,
    },
    // Eliminamos formContainer y input de este archivo
    courseCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        padding: 18,
        borderRadius: 10,
        marginBottom: 10,
        borderLeftWidth: 5,
        borderLeftColor: COLORS.PRIMARY_BROWN,
        elevation: 2,
    },
    cardName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.TEXT_DARK,
    },
    cardAction: {
        fontSize: 12,
        color: COLORS.ACCENT_BROWN,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 30,
        color: COLORS.LIGHT_BROWN,
        fontStyle: 'italic',
    },
    fab: {
        position: 'absolute',
        width: 50,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        right: 30,
        bottom: 30,
        backgroundColor: COLORS.PRIMARY_BROWN, 
        borderRadius: 25,
        elevation: 8,
    },
    fabText: {
        fontSize: 24,
        color: COLORS.WHITE,
        lineHeight: 24,
    }
});

export default CourseLockerScreen;