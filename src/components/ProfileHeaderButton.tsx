// src/components/ProfileHeaderButton.tsx (VERSIÓN ESTABLE CON INICIALES)
import React from 'react';
import { TouchableOpacity, Alert, StyleSheet, View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { COLORS } from '../styles/colors';

const ProfileHeaderButton: React.FC = () => {
    const navigation = useNavigation();
    const { signOut, user } = useAuth();
    
    const displayName = user?.name || user?.email || 'Docente'; 
    const initial = displayName.charAt(0).toUpperCase();

    const handleProfilePress = () => {
        Alert.alert(
            `Menú de ${displayName.split(' ')[0]}`,
            'Selecciona una opción:',
            [
                { text: '✏️ Editar Perfil', onPress: () => navigation.navigate('ProfileEdit' as never), },
                { text: 'Cerrar Sesión 🔒', style: 'destructive', onPress: handleLogout, },
                { text: 'Cancelar', style: 'cancel', },
            ],
            { cancelable: true }
        );
    };

    const handleLogout = async () => {
    try {
        await signOut(); // Asegura que esta función se llama
    } catch (error) {
        Alert.alert('Error', 'No se pudo cerrar la sesión.');
    }
    };

    return (
        <TouchableOpacity 
            onPress={handleProfilePress} 
            style={styles.container}
        >
            <View style={styles.profileCircle}>
                <Text style={styles.profileInitial}>{initial}</Text> 
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        marginRight: 0,
        // El padding lo controla el headerStyle en MainMenuScreen
        paddingTop: -50, 
        marginBottom: 0, 
    },
    profileCircle: {
        width: 30,
        height: 30,
        borderRadius: 30, 
        backgroundColor: COLORS.PRIMARY_BROWN,
        justifyContent: 'center', 
        borderWidth: 2,
        borderColor: COLORS.WHITE,
        overflow: 'hidden', 
    },
    profileInitial: {
        fontSize: 18, 
        fontWeight: 'bold',
        color: COLORS.WHITE,
        lineHeight: 20, 
        textAlign: 'center',
    }
});

export default ProfileHeaderButton;