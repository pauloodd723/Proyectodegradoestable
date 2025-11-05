// src/components/CourseFormModal.tsx (Nuevo Archivo)
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Modal, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { createCourse } from '../api/services/dbService';
import { getCurrentUser } from '../api/services/authService';
import { COLORS } from '../styles/colors';

interface CourseFormModalProps {
    isVisible: boolean;
    onClose: () => void;
    onCourseCreated: (newCourse: any) => void;
}

const CourseFormModal: React.FC<CourseFormModalProps> = ({ isVisible, onClose, onCourseCreated }) => {
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleCreate = async () => {
        if (!name.trim()) {
            Alert.alert('Advertencia', 'El nombre del curso es obligatorio.');
            return;
        }

        setIsLoading(true);
        try {
            const currentUser = await getCurrentUser();
            if (!currentUser) throw new Error('Usuario no autenticado.');
            
            const newCourse = await createCourse(name.trim(), currentUser.$id);
            
            Alert.alert('Éxito', `Curso "${newCourse.name}" creado.`);
            onCourseCreated(newCourse);
            setName(''); // Limpiar campo
            onClose(); // Cerrar modal

        } catch (error) {
            Alert.alert('Error', 'No se pudo crear el curso. Revisa permisos/conexión.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            visible={isVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Crear Nuevo Curso 📚</Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre del curso (Ej: 1° Básico)"
                            value={name}
                            onChangeText={setName}
                            placeholderTextColor={COLORS.LIGHT_BROWN}
                        />
                        
                        <View style={styles.buttonContainer}>
                            <Button title="Cancelar" onPress={onClose} color={COLORS.LIGHT_BROWN} />
                            <Button 
                                title={isLoading ? "Creando..." : "Guardar Curso"}
                                onPress={handleCreate}
                                color={COLORS.PRIMARY_BROWN}
                                disabled={isLoading || !name.trim()}
                            />
                        </View>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.4)', },
    modalView: { margin: 20, backgroundColor: COLORS.WHITE, borderRadius: 20, padding: 35, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, elevation: 5, width: '90%', },
    modalTitle: { marginBottom: 20, textAlign: 'center', fontSize: 20, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, },
    input: { height: 45, borderColor: COLORS.ACCENT_BROWN, borderWidth: 1, borderRadius: 8, paddingHorizontal: 15, marginBottom: 20, width: '100%', backgroundColor: COLORS.WHITE, color: COLORS.TEXT_DARK, },
    buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', },
});

export default CourseFormModal;