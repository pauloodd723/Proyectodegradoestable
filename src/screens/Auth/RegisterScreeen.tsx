// src/screens/Auth/RegisterScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { registerUser } from '../../api/services/authService';

// Define tus tipos de navegación (asumiendo AuthStack)
type AuthStackParamList = {
    Login: undefined;
    Register: undefined;
    MainMenu: undefined;
};
type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        if (password !== confirmPassword) {
            Alert.alert('Error', 'Las contraseñas no coinciden.');
            return;
        }

        if (!name || !email || !password) {
            Alert.alert('Error', 'Todos los campos son obligatorios.');
            return;
        }

        setIsLoading(true);
        try {
            await registerUser(name, email, password);
            Alert.alert('Éxito', '¡Registro completado! Por favor, inicia sesión.');
            
            // Navegar a la pantalla de Login después de un registro exitoso
            navigation.navigate('Login'); 

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Error desconocido al registrar.';
            Alert.alert('Error de Registro', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Registro de Docente</Text>
            
            <TextInput
                style={styles.input}
                placeholder="Nombre Completo"
                value={name}
                onChangeText={setName}
                keyboardType="default"
            />
            <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput
                style={styles.input}
                placeholder="Contraseña"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
            <TextInput
                style={styles.input}
                placeholder="Confirmar Contraseña"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
            />
            
            <View style={styles.buttonSpacing}>
                <Button 
                    title={isLoading ? "Registrando..." : "Registrar"}
                    onPress={handleRegister}
                    disabled={isLoading}
                    color="#5D4037"
                />
            </View>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginLink}>¿Ya tienes cuenta? Inicia Sesión</Text>
            </TouchableOpacity>
            
            {isLoading && <ActivityIndicator size="large" color="#4CAF50" style={styles.loading} />}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 30,
        backgroundColor: '#F7F7F7',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        height: 50,
        borderColor: '#CCC',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 15,
        backgroundColor: 'white',
    },
    buttonSpacing: {
        marginTop: 10,
        marginBottom: 20,
    },
    loginLink: {
        textAlign: 'center',
        color: '#2196F3',
        marginTop: 10,
    },
    loading: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
    }
});

export default RegisterScreen;