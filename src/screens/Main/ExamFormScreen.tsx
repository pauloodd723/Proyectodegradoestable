// src/screens/Main/ExamsFormScreen.tsx (CÓDIGO COMPLETO Y FINAL)
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet,KeyboardAvoidingView, TextInput, Button, Alert, ActivityIndicator, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createExam, getTeacherCourses } from '../../api/services/dbService';
import { getCurrentUser } from '../../api/services/authService';
import { MainStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors';

type ExamFormScreenProps = NativeStackScreenProps<MainStackParamList, 'ExamsForm'>;

const ExamsFormScreen: React.FC<ExamFormScreenProps> = ({ navigation, route }) => {
    // Parámetros opcionales (vienen de StudentList o Menu)
    const initialCourseId = route.params?.courseId;
    const initialCourseName = route.params?.courseName;
    
    const [examName, setExamName] = useState('');
    const [selectedCourseId, setSelectedCourseId] = useState<string | undefined>(initialCourseId);
    const [selectedCourseName, setSelectedCourseName] = useState<string | undefined>(initialCourseName);
    const [availableCourses, setAvailableCourses] = useState<any[]>([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [teacherId, setTeacherId] = useState<string | null>(null);

    // 1. Cargar Cursos
    useEffect(() => {
        const loadCourses = async () => {
            const currentUser = await getCurrentUser();
            if (!currentUser) {
                Alert.alert('Error', 'Sesión expirada.');
                navigation.replace('Login' as any);
                return;
            }
            setTeacherId(currentUser.$id);

            try {
                const courses = await getTeacherCourses(currentUser.$id);
                setAvailableCourses(courses);

                // Si no hay curso pre-seleccionado, y hay cursos, seleccionamos el primero como default
                if (!initialCourseId && courses.length > 0) {
                    setSelectedCourseId(courses[0].$id);
                    setSelectedCourseName(courses[0].name);
                }
            } catch (e) {
                Alert.alert('Error', 'No se pudieron cargar los cursos. Revisa permisos de lectura en la colección Courses.');
            } finally {
                setLoadingCourses(false);
            }
        };
        loadCourses();
    }, [initialCourseId]);
    
    // 2. Manejar Selección de Curso (Solo si no viene pre-seleccionado)
    const handleCourseSelection = () => {
        if (availableCourses.length === 0) {
            Alert.alert('Aviso', 'Aún no has creado ningún curso.');
            return;
        }

        const courseOptions = availableCourses.map(course => ({
            text: course.name,
            onPress: () => {
                setSelectedCourseId(course.$id);
                setSelectedCourseName(course.name);
            }
        }));

        Alert.alert('Seleccionar Curso', 'Elige el curso al que aplicar el examen:', 
            [...courseOptions, { text: 'Cancelar', style: 'cancel' }]);
    };

    // 3. Manejar Creación de Examen
    const handleCreate = async () => {
        if (!examName.trim() || !selectedCourseId) {
            Alert.alert('Advertencia', 'Debes nombrar el examen y seleccionar un curso.');
            return;
        }

        setIsSaving(true);
        try {
            await createExam(
                examName.trim(),
                selectedCourseId,
                teacherId!,
                true // Asignación por defecto a todos los alumnos
            );

            Alert.alert('Éxito', `Examen creado y asignado a todos los alumnos de ${selectedCourseName}.`);
            navigation.goBack();

        } catch (error) {
            Alert.alert('Error', 'No se pudo crear el examen. Revisa permisos de Creación en la colección Exams.');
        } finally {
            setIsSaving(false);
        }
    };

    if (loadingCourses) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} /></View>;
    }

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.title}>Crear Examen</Text>

                {/* Selección de Curso (Solo si no viene pre-seleccionado) */}
                <Text style={styles.label}>Curso de Aplicación:</Text>
                <TouchableOpacity 
                    onPress={handleCourseSelection} 
                    disabled={!!initialCourseId} // Deshabilitado si el curso ya fue pasado por parámetro
                    style={styles.pickerContainer}
                >
                    <Text style={styles.pickerText}>
                        {selectedCourseName || 'Selecciona un Curso'}
                    </Text>
                    {/* Botón de cambio solo si no viene de la lista de alumnos */}
                    {!initialCourseId && <Text style={styles.selectButtonText}>Cambiar ▾</Text>}
                </TouchableOpacity>

                {/* Nombre del Examen */}
                <Text style={styles.label}>Nombre del Examen:</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Suma y Resta I"
                    value={examName}
                    onChangeText={setExamName}
                    placeholderTextColor={COLORS.LIGHT_BROWN}
                />
                
                <Text style={styles.infoText}>
                    *Este examen será asignado automáticamente a **todos** los alumnos del curso seleccionado.
                </Text>

                <Button
                    title={isSaving ? "Guardando..." : "Crear y Asignar Examen"}
                    onPress={handleCreate}
                    color={COLORS.PRIMARY_BROWN}
                    disabled={isSaving || !examName.trim() || !selectedCourseId}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.OFF_WHITE, },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.OFF_WHITE, },
    scrollContent: { padding: 20, paddingBottom: 50, },
    title: { fontSize: 24, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 30, textAlign: 'center', },
    label: { fontSize: 16, color: COLORS.TEXT_DARK, marginBottom: 5, fontWeight: '600', },
    input: { backgroundColor: COLORS.WHITE, borderWidth: 1, borderColor: COLORS.LIGHT_BROWN, borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16, color: COLORS.TEXT_DARK, },
    infoText: { fontSize: 12, color: COLORS.ACCENT_BROWN, marginBottom: 20, textAlign: 'center', },
    
    pickerContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.WHITE, borderWidth: 1, borderColor: COLORS.LIGHT_BROWN, borderRadius: 8, padding: 12, marginBottom: 15, },
    pickerText: { fontSize: 16, color: COLORS.PRIMARY_BROWN, fontWeight: '600', },
    selectButtonText: { fontSize: 14, color: COLORS.LIGHT_BROWN, },
});

export default ExamsFormScreen;