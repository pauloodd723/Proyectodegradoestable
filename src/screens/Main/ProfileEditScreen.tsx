// src/screens/Profile/ProfileEditScreen.tsx (CÓDIGO FINAL Y FUNCIONAL)
import React, { useState, useEffect, useLayoutEffect } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, 
    TextInput, ScrollView, Alert, Platform, 
    ActivityIndicator, KeyboardAvoidingView, Image, SafeAreaView
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import { useAuth } from '../../contexts/AuthContext';
// Importaciones de servicios
import { getOrCreateProfile, updateProfile, TeacherProfile, getTeacherCourses } from '../../api/services/dbService'; 
import { COLORS } from '../../styles/colors'; // <-- Importación base

type ProfileEditScreenProps = NativeStackScreenProps<MainStackParamList, 'ProfileEdit'>;

// Interfaz de Estado Local
interface ProfileDataState {
    documentId: string;
    age: string;
    titles: string;
    gender: string;
    courseInChargeId: string | null; 
}

const ProfileEditScreen: React.FC<ProfileEditScreenProps> = ({ navigation }) => {
    const { user } = useAuth();
    
    const [profile, setProfile] = useState<ProfileDataState | null>(null);
    const [name] = useState(user?.name || 'Docente'); 
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [availableCourses, setAvailableCourses] = useState<any[]>([]);
    const [courseNameInCharge, setCourseNameInCharge] = useState('No asignado'); 

    const initialForPhoto = name.charAt(0).toUpperCase();

    // 1. Configuración del Header
    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: true,
            headerTitle: 'Editar Perfil', 
            headerTitleStyle: {
                fontWeight: 'bold',
                fontSize: 18,
                color: COLORS.WHITE,
            },
            headerStyle: { 
                backgroundColor: COLORS.PRIMARY_BROWN, // Color CAFÉ
                paddingTop: Platform.OS === 'ios' ? 0 : 0, 
                height: Platform.OS === 'ios' ? 56 : 56, 
            } as any, 
            headerTintColor: COLORS.WHITE,
        });
    }, [navigation]);


    // 2. Cargar Perfil y Cursos Disponibles
    useEffect(() => {
        const loadProfile = async () => {
            if (user) {
                try {
                    const loadedProfile: any = await getOrCreateProfile(user.$id, user.name || 'Docente'); 
                    const teacherCourses = await getTeacherCourses(user.$id); // CARGA DE CURSOS

                    setAvailableCourses(teacherCourses);
                    
                    setProfile({
                        documentId: loadedProfile.$id,
                        age: loadedProfile.age !== null && loadedProfile.age !== undefined ? String(loadedProfile.age) : '',
                        titles: loadedProfile.titles || '',
                        gender: loadedProfile.gender || '',
                        courseInChargeId: loadedProfile.courseInChargeId || null,
                    });
                    
                    if (loadedProfile.courseInChargeId) {
                        const currentCourse = teacherCourses.find(c => c.$id === loadedProfile.courseInChargeId);
                        if (currentCourse) {
                            setCourseNameInCharge(currentCourse.name);
                        }
                    }
                } catch (error) {
                    console.error('Error al cargar perfil:', error);
                    Alert.alert('Error', 'No se pudo cargar la información del perfil.');
                } finally {
                    setIsLoading(false);
                }
            }
        };
        loadProfile();
    }, [user]);

    // 3. Función para manejar la selección del curso
    const handleCourseSelection = () => {
        if (availableCourses.length === 0) {
            Alert.alert('Aviso', 'Aún no has creado ningún curso. Ve a "Gestionar Cursos" primero.');
            return;
        }

        const courseOptions = availableCourses.map(course => ({
            text: course.name,
            onPress: () => {
                setProfile(prev => prev ? ({ ...prev, courseInChargeId: course.$id }) : null);
                setCourseNameInCharge(course.name);
            }
        }));

        Alert.alert(
            'Seleccionar Curso a Cargo',
            'Elige el curso principal:',
            [
                ...courseOptions,
                { text: 'Cancelar', style: 'cancel' }
            ]
        );
    };


    // 4. Guardar Perfil
    const handleSave = async () => {
        if (!user || !profile || isSaving) return;
        setIsSaving(true);
        
        try {
            const ageValue = parseInt(profile.age);
            
            const dataToUpdate = {
                age: (ageValue > 0) ? ageValue : null, 
                titles: profile.titles,
                gender: profile.gender,
                courseInChargeId: profile.courseInChargeId,
                profilePhotoId: null, 
            } as Partial<Omit<any, "$id" | "userId">>; 

            await updateProfile(profile.documentId, dataToUpdate);
            
            Alert.alert('Éxito', 'Perfil actualizado correctamente.');
            navigation.goBack();

        } catch (error) {
            console.error('Error al guardar perfil:', error);
            Alert.alert('Error', `No se pudo guardar: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <View style={[styles.container, { justifyContent: 'center' }]}><ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} /></View>;
    }
    
    const behavior = Platform.OS === 'ios' ? 'padding' : 'height';
    
    return (
        <KeyboardAvoidingView 
            style={styles.container} 
            behavior={behavior} 
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} 
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                <Text style={styles.header}>Editar Perfil Docente</Text>

                {/* Sección de Foto (ESTÁTICA) */}
                <View style={styles.photoContainer}>
                    <View style={styles.photoWrapper}>
                        <Text style={styles.initialPlaceholderText}>{initialForPhoto}</Text>
                    </View>
                </View>

                {/* Nombre (Solo Lectura) */}
                <Text style={styles.label}>Nombre Completo</Text>
                <TextInput
                    style={[styles.input, styles.readOnlyInput]}
                    value={name} 
                    editable={false} 
                />
                
                {/* CURSO A CARGO (INTERACTIVO) */}
                <Text style={styles.label}>A Cargo de (Curso)</Text>
                <TouchableOpacity onPress={handleCourseSelection} style={styles.pickerContainer}>
                    <Text style={styles.pickerText}>
                        {courseNameInCharge}
                    </Text>
                    <Text style={styles.selectButtonText}>Cambiar ▾</Text>
                </TouchableOpacity>
                
                {/* Título */}
                <Text style={styles.label}>Título Profesional</Text>
                <TextInput
                    style={styles.input}
                    value={profile?.titles || ''}
                    onChangeText={(text) => setProfile(prev => prev ? ({ ...prev, titles: text }) : null)}
                />
                
                {/* Sexo */}
                <Text style={styles.label}>Sexo</Text>
                <TextInput
                    style={styles.input}
                    value={profile?.gender || ''}
                    onChangeText={(text) => setProfile(prev => prev ? ({ ...prev, gender: text }) : null)}
                />

                {/* Edad (Numérico) */}
                <Text style={styles.label}>Edad (Años)</Text>
                <TextInput
                    style={styles.input}
                    value={profile?.age}
                    onChangeText={(text) => {
                           const ageValue = text.replace(/[^0-9]/g, ''); 
                           setProfile(prev => prev ? ({ ...prev, age: ageValue }) : null);
                    }}
                    keyboardType="numeric" 
                    returnKeyType="done" 
                    onSubmitEditing={handleSave} 
                />
                
                <View style={{ height: 20 }} />

                {/* Botón Guardar */}
                <TouchableOpacity 
                    style={styles.saveButton} 
                    onPress={handleSave} 
                    disabled={isSaving}
                >
                    {isSaving ? (
                        <ActivityIndicator color={COLORS.WHITE} />
                    ) : (
                        <Text style={styles.saveButtonText}>Guardar Cambios</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </KeyboardAvoidingView>
    );
};

// Estilos (Corregidos los colores faltantes)
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.OFF_WHITE, },
    scrollContent: { padding: 20, paddingBottom: 50, },
    header: { fontSize: 24, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, marginBottom: 30, textAlign: 'center', },
    label: { fontSize: 16, color: COLORS.TEXT_DARK, marginBottom: 5, fontWeight: '600', },
    input: { 
        backgroundColor: COLORS.WHITE, 
        borderWidth: 1, 
        borderColor: COLORS.OFF_WHITE, // Usamos OFF_WHITE como borde LIGHT_GREY
        borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16, color: COLORS.TEXT_DARK, 
    },
    readOnlyInput: { 
        backgroundColor: COLORS.OFF_WHITE, // Usamos OFF_WHITE como fondo
        color: COLORS.LIGHT_BROWN, 
    },
    saveButton: { backgroundColor: COLORS.PRIMARY_BROWN, padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 20, },
    saveButtonText: { color: COLORS.WHITE, fontSize: 18, fontWeight: 'bold', },
    
    // Estilos de Foto/UX Simplificados
    photoContainer: { alignItems: 'center', marginBottom: 30, },
    photoWrapper: { 
        width: 120, height: 120, borderRadius: 60, 
        backgroundColor: COLORS.ACCENT_BROWN, 
        justifyContent: 'center', alignItems: 'center', 
        marginBottom: 10, borderWidth: 4, 
        borderColor: COLORS.PRIMARY_BROWN, 
        overflow: 'hidden', 
    },
    initialPlaceholderText: {
        fontSize: 50, 
        fontWeight: 'bold',
        color: COLORS.WHITE,
    },
    // Estilos del selector
    pickerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.OFF_WHITE, // Usamos OFF_WHITE como borde LIGHT_GREY
        borderRadius: 8,
        padding: 12,
        marginBottom: 15,
    },
    pickerText: {
        fontSize: 16,
        color: COLORS.PRIMARY_BROWN,
        fontWeight: '600',
    },
    selectButtonText: {
        fontSize: 14,
        color: COLORS.LIGHT_BROWN,
    },
});

export default ProfileEditScreen;