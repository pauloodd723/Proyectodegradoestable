// src/screens/Main/ScanExamScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, Image, ActivityIndicator, Platform, Button } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker'; // ⚡ Expo 54
import { uploadFile } from '../../api/services/storageService';
import { saveExamResult } from '../../api/services/dbService';
import { MainStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors';
import { useAuth } from '../../contexts/AuthContext';

type ScanExamScreenProps = NativeStackScreenProps<MainStackParamList, 'ScanExam'>;

const MOCK_TOTAL_SCORE = 100;
const MOCK_ANALYSIS_STRING = JSON.stringify({ operation: "SUBIDA ESTABLE" });

const ScanExamScreen: React.FC<ScanExamScreenProps> = ({ navigation, route }) => {
  const { examId, studentId } = route.params;
  const { user } = useAuth();

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [imageUrlToView, setImageUrlToView] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');

  // Permisos cámara
  useEffect(() => {
    if (!cameraPermission?.granted) {
      requestCameraPermission();
    }
  }, [cameraPermission]);

  // Permiso galería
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
    if (cameraRef.current) {
      setIsLoading(true);
      try {
        const photo = await cameraRef.current.takePictureAsync();
        setScannedImage(photo.uri);
      } catch (error) {
        Alert.alert('Error de Cámara', 'No se pudo tomar la foto. Verifica los permisos.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // ⚡ Expo 54
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setScannedImage(result.assets[0].uri);
    }
  };

  const processScan = async () => {
    if (!scannedImage) {
      Alert.alert('Advertencia', 'Debes escanear o subir una imagen antes de procesar.');
      return;
    }

    const currentTeacherId = user?.$id;
    if (!currentTeacherId) {
      Alert.alert('Error', 'No se pudo identificar al docente.');
      return;
    }

    setIsLoading(true);

    try {
      const mimeType = 'image/jpeg';
      const fileName = `exam_${examId}_${studentId}_${Date.now()}.jpg`;

      // Subida a Appwrite
      const scanFileId = await uploadFile(scannedImage, mimeType, fileName);

      // Guardar mínimo en DB
      await saveExamResult(
        examId,
        studentId,
        scanFileId,
        MOCK_TOTAL_SCORE,
        MOCK_ANALYSIS_STRING,
        currentTeacherId
      );

      setImageUrlToView(`https://fra.cloud.appwrite.io/v1/storage/buckets/69077f0b003ca51825e7/files/${scanFileId}/view?project=6907781a000527da7fd1`);
      Alert.alert('Subida Exitosa', 'El examen se subió correctamente.');
      navigation.goBack();
    } catch (error) {
      console.error('FALLO EN LA CADENA DE SUBIDA:', error);
      Alert.alert('Error', (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!cameraPermission) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} /></View>;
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
      <Text style={styles.headerText}>Escanear Examen para: {studentId}</Text>

      <View style={styles.cameraContainer}>
        {imageUrlToView ? (
          <Image source={{ uri: imageUrlToView }} style={styles.previewImage} />
        ) : scannedImage ? (
          <Image source={{ uri: scannedImage }} style={styles.previewImage} />
        ) : (
          <CameraView style={styles.camera} facing={facing} ref={cameraRef} />
        )}
      </View>

      <View style={styles.actionsContainer}>
        {imageUrlToView ? (
          <Button title="SUBIDA COMPLETADA. Volver" onPress={() => navigation.goBack()} color={COLORS.SUCCESS} />
        ) : scannedImage ? (
          <>
            <TouchableOpacity style={[styles.actionButton, styles.retakeButton]} onPress={() => setScannedImage(null)} disabled={isLoading}>
              <Text style={styles.buttonText}>Retomar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.processButton]} onPress={processScan} disabled={isLoading}>
              <Text style={styles.buttonText}>{isLoading ? 'Subiendo...' : 'Subir a Appwrite'}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={[styles.actionButton, styles.captureButton, { flex: 1 }]} onPress={takePicture} disabled={isLoading}>
            <Text style={styles.buttonText}>Capturar 📷</Text>
          </TouchableOpacity>
        )}
      </View>

      {!scannedImage && (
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
