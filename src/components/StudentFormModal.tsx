// src/components/StudentFormModal.tsx (Nuevo Archivo)
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Modal, TouchableWithoutFeedback, Keyboard, ActivityIndicator } from 'react-native';
import { createStudent } from '../api/services/dbService';
import { getCurrentUser } from '../api/services/authService';
import { COLORS } from '../styles/colors';

interface StudentFormModalProps {
    isVisible: boolean;
    onClose: () => void;
    courseId: string;
    courseName: string;
    onStudentCreated: (newStudent: any) => void;
}

const StudentFormModal: React.FC<StudentFormModalProps> = ({ isVisible, onClose, courseId, courseName, onStudentCreated }) => {
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleCreate = async () => {
        if (!name.trim()) {
            Alert.alert('Advertencia', 'El nombre del alumno es obligatorio.');
            return;
        }

        setIsLoading(true);
        try {
            const currentUser = await getCurrentUser();
            if (!currentUser) throw new Error('Usuario no autenticado.');
            
            // Llama al servicio para crear el alumno
            const newStudent = await createStudent(name.trim(), courseId, currentUser.$id);
            
            Alert.alert('Éxito', `Alumno "${newStudent.fullName}" agregado a ${courseName}.`);
            onStudentCreated(newStudent); // Notificar a la pantalla padre para actualizar la lista
            setName(''); // Limpiar campo
            onClose(); // Cerrar modal

        } catch (error) {
            Alert.alert('Error', 'No se pudo crear el alumno. Revisa permisos/conexión.');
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
            {/* Permite ocultar el teclado al tocar fuera de los inputs */}
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Agregar Alumno a "{courseName}"</Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre completo del alumno"
                            value={name}
                            onChangeText={setName}
                            placeholderTextColor={COLORS.LIGHT_BROWN}
                        />
                        
                        <View style={styles.buttonContainer}>
                            <Button title="Cancelar" onPress={onClose} color={COLORS.LIGHT_BROWN} />
                            <Button 
                                title={isLoading ? "Creando..." : "Guardar Alumno"}
                                onPress={handleCreate}
                                color={COLORS.PRIMARY_BROWN}
                                disabled={isLoading || !name.trim()}
                            />
                        </View>
                        {isLoading && <ActivityIndicator size="small" color={COLORS.PRIMARY_BROWN} style={{ marginTop: 10 }} />}
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)', },
    modalView: { margin: 20, backgroundColor: COLORS.WHITE, borderRadius: 15, padding: 30, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, elevation: 5, width: '90%', },
    modalTitle: { marginBottom: 20, textAlign: 'center', fontSize: 20, fontWeight: 'bold', color: COLORS.PRIMARY_BROWN, },
    input: { height: 45, borderColor: COLORS.ACCENT_BROWN, borderWidth: 1, borderRadius: 8, paddingHorizontal: 15, marginBottom: 15, width: '100%', backgroundColor: COLORS.WHITE, color: COLORS.TEXT_DARK, },
    buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10, },
});

export default StudentFormModal;