// src/screens/Auth/WelcomeScreen.tsx (Actualizado)
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types'; 
import { COLORS } from '../../styles/colors'; // Importar colores

type WelcomeScreenProps = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
    return (
        <View style={styles.container}>
            {/* CORRECCIÓN: El texto se centra por medio de textAlign: 'center' */}
            <Text style={styles.title}>
                👋 ¡Bienvenido a Emai-App!
            </Text>
            <Text style={styles.subtitle}>
                Tu asistente de IA para la enseñanza de operaciones básicas.
            </Text>
            
            <View style={styles.buttonContainer}>
                <Button 
                    title="Empezar Emai-App" 
                    onPress={() => navigation.navigate('Login' as any)} 
                    color={COLORS.PRIMARY_BROWN} // Color café
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: COLORS.WHITE, // Fondo blanco
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
        color: COLORS.PRIMARY_BROWN, // Texto café
        textAlign: 'center', // <--- Clave para centrar el bloque de texto
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 40,
        color: COLORS.TEXT_DARK,
    },
    buttonContainer: {
        width: '80%',
        marginTop: 20,
    }
});

export default WelcomeScreen;