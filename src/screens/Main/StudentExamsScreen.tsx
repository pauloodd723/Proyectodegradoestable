// src/screens/Main/StudentExamsScreen.tsx (CÓDIGO COMPLETO Y CORREGIDO PARA EL FLUJO)
import React, { useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
// CORRECCIÓN: Las importaciones ahora son válidas
import { 
    getExamResult, getExamResultsByStudent,
    getStudentDetails, 
    getExamTemplatesByCourse, 
    ExamResult, Exam, Student 
} from '../../api/services/dbService'; 
import { MainStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors';
import { useFocusEffect } from '@react-navigation/native';

type StudentExamsScreenProps = NativeStackScreenProps<MainStackParamList, 'StudentExams'>;

// Interfaz Unificada para la lista que se va a mostrar
type ExamDisplayItem = {
    id: string; // ID único para la lista
    title: string;
    status: 'CALIFICADO' | 'PENDIENTE';
    score?: number; 
    resultId?: string; // ID del resultado si está calificado
    templateId: string; // ID de la plantilla de examen
    createdAt?: string; // Fecha de creación/calificación
};

const StudentExamsScreen: React.FC<StudentExamsScreenProps> = ({ navigation, route }) => {
    const { studentId, studentName } = route.params;
    const displayName = studentName?.split(' ')[0] ?? 'Estudiante';
    const [examItems, setExamItems] = useState<ExamDisplayItem[]>([]);
    const [loading, setLoading] = useState(true);

    useLayoutEffect(() => {
        navigation.setOptions({
            title: `Exámenes de ${displayName}`,
            headerStyle: { backgroundColor: COLORS.PRIMARY_BROWN },
            headerTintColor: COLORS.WHITE,
        });
    }, [navigation, displayName]);

    // Usar useEffect para cargar los datos inicialmente
    useEffect(() => {
        loadData();
    }, [studentId]);
    
    // Usar useFocusEffect para recargar al volver de escanear/calificar
    // Nota: Necesitas instalar 'react-native-safe-area-context' para esto
    // useFocusEffect(
    //     useCallback(() => {
    //         loadData();
    //     }, [studentId])
    // );
    useFocusEffect(
    useCallback(() => {
        loadData();
    }, [studentId]) // Dispara loadData cuando la pantalla vuelve a estar enfocada
    );

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // 1. Obtener detalles del estudiante
            const studentDetails = await getStudentDetails(studentId);
            if (!studentDetails) {
                Alert.alert('Error', 'No se encontraron los detalles del estudiante.');
                setLoading(false);
                return;
            }
            const courseId = studentDetails.courseId;

            // 2. Obtener Plantillas (Exams) y Resultados (ExamResults)
            const templates = await getExamTemplatesByCourse(courseId);
            const results = await getExamResultsByStudent(studentId);
            
            // CONSOLIDACIÓN DE DATOS
            const consolidatedList: ExamDisplayItem[] = [];
            const completedResultsMap = new Map<string, ExamResult>(); 
            results.forEach(result => completedResultsMap.set(result.examId, result)); 

            // Iterar sobre las PLANTILLAS para generar la lista
            templates.forEach(template => {
                const result = completedResultsMap.get(template.$id);
                
                if (result) {
                    consolidatedList.push({
                        id: result.$id, title: template.name, status: 'CALIFICADO',
                        score: result.totalScore, resultId: result.$id, templateId: template.$id,
                        createdAt: result.$createdAt,
                    });
                } else {
                    consolidatedList.push({
                        id: template.$id, title: template.name, status: 'PENDIENTE',
                        templateId: template.$id,
                    });
                }
            });

            // Ordenar: Pendientes primero
            consolidatedList.sort((a, b) => {
                if (a.status === 'PENDIENTE' && b.status === 'CALIFICADO') return -1;
                if (a.status === 'CALIFICADO' && b.status === 'PENDIENTE') return 1;
                return a.title.localeCompare(b.title);
            });
            
            setExamItems(consolidatedList);
            
        } catch (error) {
            Alert.alert('Error', 'Error cargando datos del estudiante/exámenes.');
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    const navigateToScan = (templateId: string) => {
        navigation.navigate('ScanExam', { examId: templateId, studentId, studentName });
    };

    const renderItem = ({ item }: { item: ExamDisplayItem }) => {
        const isCompleted = item.status === 'CALIFICADO';
        const scoreColor = isCompleted && item.score! >= 70 ? COLORS.SUCCESS : (isCompleted ? COLORS.ERROR : COLORS.ACCENT_BROWN);
        
        return (
            <TouchableOpacity 
                style={styles.card}
                onPress={() => isCompleted 
                    ? navigation.navigate('Methodology' as any, { resultId: item.resultId })
                    : navigateToScan(item.templateId)
                }
            >
                <View style={styles.contentContainer}>
                    <Text style={styles.examName}>{item.title}</Text>
                    <Text style={[styles.examDate, { color: isCompleted ? COLORS.LIGHT_BROWN : COLORS.ERROR }]}>
                        {isCompleted ? `Calificado: ${new Date(item.createdAt!).toLocaleDateString()}` : 'Tocar para ESCANEAR'}
                    </Text>
                </View>
                
                <View style={styles.statusContainer}>
                    <Text style={[styles.score, { color: scoreColor }]}>
                        {isCompleted ? `${item.score}%` : item.status}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} /></View>;
    }

    return (
        <View style={styles.container}>
            <Text style={styles.listHeader}>Exámenes para {studentName}:</Text>
            
            {examItems.length === 0 ? (
                <Text style={styles.emptyText}>No hay exámenes definidos para el curso de este alumno.</Text>
            ) : (
                <FlatList
                    data={examItems}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                />
            )}
            
            
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.OFF_WHITE, padding: 20, },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', },
    listHeader: { fontSize: 20, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 15, },
    emptyText: { textAlign: 'center', color: COLORS.LIGHT_BROWN, marginTop: 20, fontStyle: 'italic', },
    
    card: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: COLORS.WHITE, padding: 15, borderRadius: 10, marginBottom: 10,
        borderLeftWidth: 4, elevation: 2, 
    },
    contentContainer: { flex: 1, marginRight: 10 },
    statusContainer: { alignItems: 'flex-end' },
    examName: { fontSize: 16, fontWeight: 'bold', color: COLORS.TEXT_DARK, },
    examDate: { fontSize: 12, color: COLORS.LIGHT_BROWN, marginTop: 2, fontStyle: 'italic' },
    score: { fontSize: 18, fontWeight: 'bold', }, 
    
   
});

export default StudentExamsScreen;