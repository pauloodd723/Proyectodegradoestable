// src/screens/AI/MethodologyScreen.tsx (CÓDIGO FINAL CORREGIDO Y ESTABLE)
import React, { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, Platform, Image, TouchableOpacity } from 'react-native'; 
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getExamResult, deleteAnalysis, ExamResult } from '../../api/services/dbService'; 
import { getFilePreview } from '../../api/services/storageService'; 
import { MainStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors'; 
import Icon from 'react-native-vector-icons/Ionicons'; 

// Interfaz para el JSON de análisis que viene de Python
interface PythonAnalysis {
    operation: string; 
    correct_answer: number;
    student_answer: number;
    is_correct: boolean;
    error_type: string;
    metodologias: string[]; // Lista de las 5 metodologías (strings)
    total_score: number; // 100 o 0
}

type MethodologyScreenProps = NativeStackScreenProps<MainStackParamList, 'Methodology'>;


const MethodologyScreen: React.FC<MethodologyScreenProps> = ({ navigation, route }) => {
    const { resultId } = route.params;

    const [resultData, setResultData] = useState<ExamResult | null>(null);
    const [analysis, setAnalysis] = useState<PythonAnalysis | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null); 
    const [loading, setLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false); 

    // Lógica para el botón de ELIMINAR en el Header (omitiendo confirmDelete y handleDelete por longitud)
    const confirmDelete = () => { /* ... */ };
    const handleDelete = async () => { /* ... */ };
    
    // 1. Configuración del Header (Tema Café)
    useLayoutEffect(() => {
        navigation.setOptions({
            title: 'Análisis de Examen por IA',
            headerStyle: { backgroundColor: COLORS.PRIMARY_BROWN },
            headerTintColor: COLORS.WHITE,
            headerRight: () => (
                <TouchableOpacity 
                    onPress={confirmDelete} 
                    disabled={loading || isDeleting}
                    style={styles.trashButton}
                >
                    {isDeleting ? (<ActivityIndicator color={COLORS.WHITE} />) : (<Text style={styles.trashIconText}>🗑️</Text>)}
                </TouchableOpacity>
            ),
            headerLeft: undefined, 
        });
    }, [navigation, loading, isDeleting, resultData]);


    useEffect(() => {
        loadData();
    }, [resultId]);

    const loadData = async () => {
        setLoading(true);
        let attempts = 0;
        const MAX_ATTEMPTS = 3;

        while (attempts < MAX_ATTEMPTS) {
            try {
                const fetchedResult = await getExamResult(resultId); 
                
                if (fetchedResult) {
                    setResultData(fetchedResult);
                    
                    const parsedAnalysis: PythonAnalysis = JSON.parse(fetchedResult.iaMethodology);
                    setAnalysis(parsedAnalysis); 
                    
                    if (fetchedResult.scanFileId) {
                        const url = getFilePreview(fetchedResult.scanFileId);
                        setImageUrl(url); 
                    }
                    
                    setLoading(false);
                    return; 
                }
            } catch (error) {
                console.warn(`Intento ${attempts + 1} fallido al cargar resultado:`, error);
            }

            attempts++;
            if (attempts < MAX_ATTEMPTS) {
                await new Promise(resolve => setTimeout(resolve, 1500));
            }
        }
        
        setLoading(false);
        Alert.alert('Error Crítico', 'No se pudo cargar la ficha de análisis después de varios intentos. El registro es inaccesible.');
    };
    
    // 🚨 FUNCIÓN DE RENDERIZADO DE METODOLOGÍAS (Definida dentro del componente)
    const renderMethodology = ({ item, index }: { item: string, index: number }) => (
        <View key={index} style={styles.methodologyCard}>
            <Text style={styles.methodologyHeader}>💡 Metodología {index + 1}:</Text>
            <Text style={styles.methodologyText}>{item}</Text>
        </View>
    );


    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} />
                <Text style={styles.loadingText}>Analizando resultados...</Text>
            </View>
        );
    }
    
    if (!analysis) {
         return <Text style={[styles.loadingText, { marginTop: 50 }]}>Análisis incompleto. No hay datos de la IA disponibles.</Text>;
    }

    // DEFINICIÓN DE VARIABLES DENTRO DEL SCOPE SEGURO
    const totalScore = analysis.total_score || 0; 
    const isCorrect = analysis.is_correct || false; 
    const scoreColor = isCorrect ? COLORS.SUCCESS : COLORS.ERROR;
    const errorsFound = !isCorrect;
    const totalOperations = analysis.metodologias?.length || 0; 

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.headerTitle}>Ficha de Análisis por IA 🤖</Text>
            
            {/* 1. Imagen Escaneada */}
            <Text style={styles.sectionTitle}>Imagen Escaneada:</Text>
            <View style={styles.imageWrapper}>
                {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.scannedImage} resizeMode="contain" />
                ) : (
                    <Text style={{ color: COLORS.ERROR }}>Error: Imagen no disponible.</Text>
                )}
            </View>

            {/* 2. Resumen del Análisis */}
            <View style={styles.summaryBox}>
                <Text style={styles.summaryOperation}>Operación Leída: <Text style={{ fontWeight: 'bold' }}>{analysis.operation}</Text></Text>
                <Text style={styles.summaryScore}>Puntuación: <Text style={{ color: scoreColor, fontWeight: 'bold' }}>{totalScore}%</Text></Text>
                <Text style={styles.summaryResult}>Respuesta Correcta: {analysis.correct_answer}</Text>
                <Text style={styles.summaryErrors}>
                    Error Principal: <Text style={{ color: errorsFound ? COLORS.ERROR : COLORS.SUCCESS, fontWeight: 'bold' }}>{analysis.error_type}</Text>
                </Text>
            </View>

            {/* 3. Metodologías (Renderizado seguro) */}
            <Text style={styles.sectionTitle}>Plan de Enseñanza ({totalOperations}):</Text>
            
            {/* 🚨 LLAMADA CORREGIDA: Usamos .map en el array de metodologías */}
            {(analysis.metodologias || []).map((item, index) => renderMethodology({ item, index }))}
            
            <View style={{ height: 50 }} />
        </ScrollView>
    );
};

// 🚨 DEFINICIÓN FINAL DE ESTILOS (DEBE ESTAR FUERA DEL COMPONENTE)
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.OFF_WHITE, padding: 20, },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', },
    loadingText: { marginTop: 10, fontSize: 16, color: COLORS.TEXT_DARK, },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 20, textAlign: 'center', },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.TEXT_DARK, marginBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.LIGHT_BROWN, paddingBottom: 5, },
    
    // Botón de Papelera
    trashButton: { paddingRight: 10, },
    trashIconText: { fontSize: 24, lineHeight: 24, },

    // Imagen
    imageWrapper: { marginBottom: 25, height: 250, backgroundColor: COLORS.OFF_WHITE, justifyContent: 'center', alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: COLORS.LIGHT_BROWN },
    scannedImage: { width: '100%', height: '100%', resizeMode: 'contain' }, 
    
    // Resumen
    summaryBox: { backgroundColor: COLORS.WHITE, borderRadius: 10, padding: 20, marginBottom: 25, borderLeftWidth: 5, borderLeftColor: COLORS.PRIMARY_BROWN, elevation: 3, },
    summaryOperation: { fontSize: 16, color: COLORS.TEXT_DARK, marginBottom: 8, },
    summaryScore: { fontSize: 18, color: COLORS.TEXT_DARK, marginBottom: 8, },
    summaryResult: { fontSize: 16, color: COLORS.TEXT_DARK, marginBottom: 8, },
    summaryErrors: { fontSize: 16, color: COLORS.TEXT_DARK, marginTop: 5, },
    
    // Metodologías
    methodologyCard: {
        backgroundColor: COLORS.WHITE, borderRadius: 8, padding: 15, marginBottom: 10,
        borderLeftWidth: 3, borderLeftColor: COLORS.ACCENT_BROWN, elevation: 1,
    },
    methodologyHeader: { fontSize: 14, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 5, },
    methodologyText: { fontSize: 14, color: COLORS.TEXT_DARK, lineHeight: 20, },
});

export default MethodologyScreen;