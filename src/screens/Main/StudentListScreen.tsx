// src/screens/Main/StudentListScreen.tsx (CÓDIGO COMPLETO Y CORREGIDO FINAL)
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getCurrentUser } from '../../api/services/authService';
import { getStudentsByCourse } from '../../api/services/dbService';
import { MainStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors';
import StudentFormModal from '../../components/StudentFormModal'; 

interface Student {
    $id: string;
    fullName: string;
    courseId: string;
    teacherId: string;
}

type StudentListScreenProps = NativeStackScreenProps<MainStackParamList, 'Students'>;


const StudentListScreen: React.FC<StudentListScreenProps> = ({ navigation, route }) => {
    const { courseId, courseName } = route.params;

    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setIsModalVisible] = useState(false); // Estado para el Modal de Alumnos

    useEffect(() => {
        loadData();
    }, [courseId]);

    const loadData = async () => {
        setLoading(true);
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            navigation.replace('MainMenu' as any);
            return;
        }

        try {
            const fetchedStudents = await getStudentsByCourse(courseId) as unknown as Student[];
            setStudents(fetchedStudents);
        } catch (error) {
            Alert.alert('Error de Acceso', 'No tienes permiso para ver los alumnos. Revisa la consola de Appwrite.');
        } finally {
            setLoading(false);
        }
    };

    const handleStudentCreated = (newStudent: Student) => {
        setStudents(prevStudents => [...prevStudents, newStudent]);
    };

    const navigateToExams = (studentId: string, studentName: string) => {
        navigation.navigate('StudentExams', { studentId, studentName });
    };
    
    // LÓGICA CLAVE: Menú de opciones del FAB
    const handleFABPress = () => {
        Alert.alert(
            "Seleccionar Acción",
            "¿Qué deseas crear para este curso?",
            [
                { 
                    text: "Crear Nuevo Alumno", 
                    onPress: () => setIsModalVisible(true) // Abre el modal de creación de alumnos
                },
                { 
                    text: "Crear Examen para Todos", 
                    // Navega directamente al formulario, pasando el curso ID
                    onPress: () => navigation.navigate('ExamsForm', { courseId, courseName }) 
                },
                { 
                    text: "Cancelar", 
                    style: "cancel" 
                },
            ]
        );
    };

    
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* CORRECCIÓN DE ESTILO: Título del curso resaltado */}
            <Text style={styles.courseTitle}>Curso: <Text style={styles.courseTitleName}>{courseName}</Text></Text>
            
            <Text style={styles.title}>Gestión de Alumnos</Text>
            
            <Text style={styles.subtitle}>Alumnos Inscritos:</Text>

            {students.length === 0 ? (
                <Text style={styles.emptyText}>Este curso no tiene alumnos inscritos.</Text>
            ) : (
                <FlatList
                    data={students}
                    keyExtractor={(item) => item.$id}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            style={styles.studentCard}
                            onPress={() => navigateToExams(item.$id, item.fullName)}
                        >
                            <Text style={styles.cardName}>{item.fullName}</Text>
                            <Text style={styles.cardAction}>Ver Progreso →</Text>
                        </TouchableOpacity>
                    )}
                    contentContainerStyle={{ paddingBottom: 80 }} 
                />
            )}

            {/* Botón Flotante para Abrir Menú de Opciones */}
            <TouchableOpacity style={styles.fab} onPress={handleFABPress}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
            
            {/* El Modal del Formulario de Alumnos */}
            <StudentFormModal
                isVisible={isModalVisible}
                onClose={() => setIsModalVisible(false)}
                courseId={courseId}
                courseName={courseName}
                onStudentCreated={handleStudentCreated}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.OFF_WHITE, padding: 20, },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.OFF_WHITE, },
    
    // ESTILOS DEL TÍTULO DEL CURSO CORREGIDO
    courseTitle: { fontSize: 18, color: COLORS.TEXT_DARK, marginBottom: 5, },
    courseTitleName: { fontSize: 20, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, }, // Estilo resaltado
    
    title: { fontSize: 24, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 20, },
    subtitle: { fontSize: 18, fontWeight: '600', color: COLORS.TEXT_DARK, marginTop: 20, marginBottom: 10, },
    
    input: { height: 45, borderColor: COLORS.LIGHT_BROWN, borderWidth: 1, borderRadius: 8, paddingHorizontal: 15, marginBottom: 10, backgroundColor: COLORS.WHITE, color: COLORS.TEXT_DARK, },
    
    studentCard: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: COLORS.WHITE, padding: 18, borderRadius: 10, marginBottom: 10,
        borderLeftWidth: 5, borderLeftColor: COLORS.ACCENT_BROWN, elevation: 2,
    },
    cardName: { fontSize: 16, fontWeight: 'bold', color: COLORS.TEXT_DARK, },
    cardAction: { fontSize: 12, color: COLORS.PRIMARY_BROWN, },
    emptyText: { textAlign: 'center', marginTop: 30, color: COLORS.LIGHT_BROWN, fontStyle: 'italic', },
    
    fab: {
        position: 'absolute', width: 50, height: 50, alignItems: 'center', justifyContent: 'center',
        right: 30, bottom: 30, backgroundColor: COLORS.PRIMARY_BROWN, borderRadius: 25, elevation: 8,
    },
    fabText: { fontSize: 24, color: COLORS.WHITE, lineHeight: 24, },
});

export default StudentListScreen;