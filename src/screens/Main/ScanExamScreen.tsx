// src/screens/Main/ScanExamScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, Image, ActivityIndicator, Platform, Button } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { MainStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors';
import { useAuth } from '../../contexts/AuthContext';
import { Client, Storage } from 'appwrite';
import { Config } from '../../api/config';

type ScanExamScreenProps = NativeStackScreenProps<MainStackParamList, 'ScanExam'>;

const client = new Client()
  .setEndpoint(Config.appwrite.endpoint)
  .setProject(Config.appwrite.projectId);
const storage = new Storage(client);

const ScanExamScreen: React.FC<ScanExamScreenProps> = ({ navigation, route }) => {
  const { examId, studentId, studentName } = route.params;
  const { user } = useAuth();

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scanFileId, setScanFileId] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');

  useEffect(() => {
    if (!cameraPermission?.granted) requestCameraPermission();
  }, [cameraPermission]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      (async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permiso', 'Se necesita permiso de galería para subir fotos.');
        }
      })();
    }
  }, []);

  const takePicture = async () => {
    if (!cameraRef.current) return;
    setIsLoading(true);
    try {
      const photo = await cameraRef.current.takePictureAsync();
      setScannedImage(photo.uri);
    } catch {
      Alert.alert('Error de Cámara', 'No se pudo tomar la foto.');
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setScannedImage(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  const processScan = async () => {
    if (!scannedImage) {
      Alert.alert('Advertencia', 'Debes escanear o subir una imagen antes de procesar.');
      return;
    }

    if (!user?.$id) {
      Alert.alert('Error', 'No se pudo identificar al docente.');
      return;
    }

    setIsLoading(true);

    try {
      const mimeType = 'image/jpeg';
      const fileName = `exam_${examId}_${studentId}_${Date.now()}.jpg`;

      const formData = new FormData();
      formData.append('file', { uri: scannedImage, name: fileName, type: mimeType } as any);
      formData.append('examId', examId);
      formData.append('studentId', studentId);
      formData.append('scanFileId', fileName);

      const backendResponse = await axios.post(
        'http://192.168.1.4:5000/scan-exam',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 }
      );

      const {
        operation,
        totalScore,
        userResult,
        correctAnswer,
        errorPrincipal,
        teachingPlan,
        message,
        scanFileId: returnedScanFileId
      } = backendResponse.data;

      setScanFileId(returnedScanFileId);

      Alert.alert(
       // 'Resultado del Examen',
       // `Operación: ${operation || '-'}\n` +
       // `Respuesta estudiante: ${userResult || '-'}\n` +
       // `Respuesta correcta: ${correctAnswer || '-'}\n` +
       // `Puntaje: ${totalScore || 0}\n` +
       // `Error principal: ${errorPrincipal || '-'}\n` +
       // `Plan de enseñanza: ${teachingPlan || '-'}\n\n` +
        `${message || ''}`
      );

      navigation.goBack();

    } catch (error) {
      console.error('FALLO EN EL PROCESO DE ESCANEO:', error);
      Alert.alert('Error', 'No se pudo procesar el examen. Revisa tu conexión o backend.');
    } finally {
      setIsLoading(false);
    }
  };

  const getScanImageUrl = (fileId: string) => {
    return storage.getFileView({
      bucketId: Config.appwrite.buckets.mainFiles,
      fileId: fileId,
    });
  };

  if (!cameraPermission) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} />
      </View>
    );
  }

  if (!cameraPermission.granted) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Necesitamos permiso de cámara para escanear exámenes.</Text>
        <Button onPress={requestCameraPermission} title="Conceder Permiso" color={COLORS.PRIMARY_BROWN} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Escanear Examen para: {studentName}</Text>

      <View style={styles.cameraContainer}>
        {scanFileId ? (
          <Image source={{ uri: getScanImageUrl(scanFileId) }} style={styles.previewImage} />
        ) : scannedImage ? (
          <Image source={{ uri: scannedImage }} style={styles.previewImage} />
        ) : (
          <CameraView style={styles.camera} facing={facing} ref={cameraRef} />
        )}
      </View>

      <View style={styles.actionsContainer}>
        {scannedImage ? (
          <>
            <TouchableOpacity style={[styles.actionButton, styles.retakeButton]} onPress={() => setScannedImage(null)} disabled={isLoading}>
              <Text style={styles.buttonText}>Retomar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.processButton]} onPress={processScan} disabled={isLoading}>
              <Text style={styles.buttonText}>{isLoading ? 'Procesando...' : 'Procesar Examen'}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={[styles.actionButton, styles.captureButton, { flex: 1 }]} onPress={takePicture} disabled={isLoading}>
            <Text style={styles.buttonText}>Capturar 📷</Text>
          </TouchableOpacity>
        )}
      </View>

      {!scannedImage && !scanFileId && (
        <TouchableOpacity style={styles.galleryButton} onPress={pickImage} disabled={isLoading}>
          <Text style={styles.galleryText}>O Subir desde Galería</Text>
        </TouchableOpacity>
      )}

      {isLoading && <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} style={styles.spinner} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.OFF_WHITE, padding: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 18, color: COLORS.ERROR, textAlign: 'center', marginBottom: 20 },
  headerText: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center', color: COLORS.TEXT_DARK },
  cameraContainer: { aspectRatio: 3 / 4, overflow: 'hidden', borderRadius: 10, marginBottom: 20, backgroundColor: '#000' },
  camera: { flex: 1 },
  previewImage: { flex: 1, resizeMode: 'contain' },
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 15 },
  actionButton: { paddingVertical: 12, borderRadius: 8, flex: 1, marginHorizontal: 5, alignItems: 'center' },
  captureButton: { backgroundColor: COLORS.PRIMARY_BROWN },
  retakeButton: { backgroundColor: COLORS.ACCENT_BROWN },
  processButton: { backgroundColor: COLORS.PRIMARY_BROWN },
  buttonText: { color: COLORS.WHITE, fontWeight: 'bold', fontSize: 16 },
  galleryButton: { padding: 10, alignItems: 'center' },
  galleryText: { color: COLORS.LIGHT_BROWN, textDecorationLine: 'underline' },
  spinner: { marginTop: 20 },
});

export default ScanExamScreen;
