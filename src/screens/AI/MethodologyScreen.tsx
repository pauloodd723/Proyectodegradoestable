// src/screens/AI/MethodologyScreen.tsx
import React, { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getExamResult, deleteAnalysis, ExamResult } from '../../api/services/dbService';
import { getFilePreview } from '../../api/services/storageService';
import { MainStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors';

interface PythonAnalysis {
  operation: string;
  correct_answer?: string | number;
  student_answer?: string | number;
  is_correct?: boolean;
  error_type?: string;
  metodologias?: string[];
  total_score?: number;
}

type MethodologyScreenProps = NativeStackScreenProps<MainStackParamList, 'Methodology'>;

const MethodologyScreen: React.FC<MethodologyScreenProps> = ({ navigation, route }) => {
  const { resultId } = route.params;

  const [resultData, setResultData] = useState<ExamResult | null>(null);
  const [analysis, setAnalysis] = useState<PythonAnalysis | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  // Configuración del header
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
          <Text style={{ fontSize: 20, color: COLORS.WHITE }}>{isDeleting ? '...' : '🗑️'}</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, loading, isDeleting]);

  useEffect(() => {
    loadData();
  }, [resultId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getExamResult(resultId);
      if (!data) throw new Error('No se encontró el resultado.');

      setResultData(data);

      // Parse JSON y mapear campos correctamente
      let parsed: PythonAnalysis = { operation: '', metodologias: [], total_score: 0 };
      if (data.iaMethodology) {
        const raw = JSON.parse(data.iaMethodology);
        parsed = {
          operation: raw.operation ?? '',
          correct_answer: raw.correctAnswer ?? '-', // respuesta correcta
          student_answer: raw.studentAnswer ?? '-', // respuesta del estudiante
          is_correct: raw.isCorrect ?? false, // si es correcta
          error_type: raw.errorPrincipal ?? '-', // error principal
          metodologias: raw.metodologias ?? [],// plan de enseñanza como array
          total_score: raw.totalScore ?? 0, // puntuación en %
        };
      }

      setAnalysis(parsed);

      if (data.scanFileId) {
        setImageUrl(getFilePreview(data.scanFileId));
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo cargar la ficha de análisis.');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert('Confirmar', '¿Deseas eliminar este análisis?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: handleDelete },
    ]);
  };

  const handleDelete = async () => {
    if (!resultData) return;
    setIsDeleting(true);
    try {
      await deleteAnalysis(resultData.$id, resultData.scanFileId ?? '');
      Alert.alert('Eliminado', 'El análisis se eliminó correctamente.');
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo eliminar el análisis.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} />
        <Text style={styles.loadingText}>Cargando análisis...</Text>
      </View>
    );
  }

  if (!analysis) {
    return <Text style={[styles.loadingText, { marginTop: 50 }]}>No hay datos de análisis disponibles.</Text>;
  }

  const metodologiasArray = analysis.metodologias ?? [];
  const isCorrect = analysis.is_correct ?? false;
  const totalScore = analysis.total_score ?? 0;
  const errorType = analysis.error_type ?? 'Ninguno';
  const operationText = analysis.operation || 'No se detectaron operaciones';

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Ficha de Análisis por IA 🤖</Text>
      
      {/* Imagen escaneada */}
      

      {/* Resumen del análisis */}
      <View style={styles.summaryBox}>
        <Text style={styles.summaryOperation}>
          Operación Leída: <Text style={{ fontWeight: 'bold' }}>{operationText}</Text>
        </Text>
        <Text style={styles.summaryScore}>
          Puntuación: <Text style={{ color: isCorrect ? COLORS.SUCCESS : COLORS.ERROR, fontWeight: 'bold' }}>{totalScore}%</Text>
        </Text>
        <Text style={styles.summaryResult}>
          Respuesta Correcta: <Text style={{ fontWeight: 'bold' }}>{analysis.correct_answer}</Text>
        </Text>
        <Text style={styles.summaryErrors}>
          Error Principal: <Text style={{ color: COLORS.ERROR, fontWeight: 'bold' }}>{errorType}</Text>
        </Text>
      </View>

      {/* Metodologías / Plan de enseñanza */}
      <Text style={styles.sectionTitle}>Plan de Enseñanza ({metodologiasArray.length}):</Text>
      {metodologiasArray.length > 0 ? (
        metodologiasArray.map((item, index) => (
          <View key={index} style={styles.methodologyCard}>
            <Text style={styles.methodologyHeader}>💡 Metodología {index + 1}:</Text>
            <Text style={styles.methodologyText}>{item}</Text>
          </View>
        ))
      ) : (
        <Text style={{ color: COLORS.TEXT_DARK }}>No hay metodologías disponibles.</Text>
      )}

      <View style={{ height: 50 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.OFF_WHITE, padding: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: COLORS.TEXT_DARK },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 20, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.TEXT_DARK, marginBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.LIGHT_BROWN, paddingBottom: 5 },
  trashButton: { paddingRight: 10 , paddingLeft: 11 },
  imageWrapper: { marginBottom: 25, height: 250, backgroundColor: COLORS.OFF_WHITE, justifyContent: 'center', alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: COLORS.LIGHT_BROWN },
  scannedImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  summaryBox: { backgroundColor: COLORS.WHITE, borderRadius: 10, padding: 20, marginBottom: 25, borderLeftWidth: 5, borderLeftColor: COLORS.PRIMARY_BROWN, elevation: 3 },
  summaryOperation: { fontSize: 16, color: COLORS.TEXT_DARK, marginBottom: 8 },
  summaryScore: { fontSize: 18, color: COLORS.TEXT_DARK, marginBottom: 8 },
  summaryResult: { fontSize: 16, color: COLORS.TEXT_DARK, marginBottom: 8 },
  summaryErrors: { fontSize: 16, color: COLORS.TEXT_DARK, marginTop: 5 },
  methodologyCard: { backgroundColor: COLORS.WHITE, borderRadius: 8, padding: 15, marginBottom: 10, borderLeftWidth: 3, borderLeftColor: COLORS.ACCENT_BROWN, elevation: 1 },
  methodologyHeader: { fontSize: 14, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 5 },
  methodologyText: { fontSize: 14, color: COLORS.TEXT_DARK, lineHeight: 20 },
});

export default MethodologyScreen;
