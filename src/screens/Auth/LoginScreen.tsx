// src/screens/Auth/LoginScreen.tsx (CÓDIGO FINAL CORREGIDO PARA COMPATIBILIDAD WEB)
import React, { useState } from 'react';
import { 
    View, Text, TextInput, Button, StyleSheet, Alert, 
    TouchableOpacity, ActivityIndicator, 
    TouchableWithoutFeedback, Keyboard, Platform // <-- Importamos Platform
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../contexts/AuthContext';
import { AuthStackParamList } from '../../navigation/types';
import { COLORS } from '../../styles/colors'; 

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { signIn } = useAuth(); 

    const handleLogin = async () => { /* ... */
        if (!email || !password) {
            Alert.alert('Error', 'Por favor, ingresa tu email y contraseña.');
            return;
        }

        setIsLoading(true);
        try {
            await signIn(email, password);
            Alert.alert('Éxito', '¡Inicio de sesión exitoso!');
        } catch (error) {
            Alert.alert('Error al Iniciar Sesión', 'Credenciales incorrectas o error de conexión.');
        } finally {
            setIsLoading(false);
        }
    };

    // 🔑 CORRECCIÓN CLAVE: Renderizado condicional DENTRO del JSX
    const isMobile = Platform.OS !== 'web';

    return (
        // Usamos el operador ternario para elegir el contenedor
        // Si es móvil, usamos TouchableWithoutFeedback. Si es web, usamos View.
        <View style={{ flex: 1 }}>
        {isMobile ? (
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.container}>
                    {/* Contenido */}
                    <Text style={styles.title}>Iniciar Sesión</Text>
                    
                    <TextInput
                        style={styles.input}
                        placeholder="Email o Nombre" 
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor={COLORS.LIGHT_BROWN}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Contraseña"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        placeholderTextColor={COLORS.LIGHT_BROWN}
                    />
                    
                    <View style={styles.buttonSpacing}>
                        <Button 
                            title={isLoading ? "Iniciando..." : "Entrar a Emai-App"}
                            onPress={handleLogin}
                            disabled={isLoading}
                            color={COLORS.PRIMARY_BROWN}
                        />
                    </View>

                    <TouchableOpacity onPress={() => navigation.navigate('Register' as any)}>
                        <Text style={styles.registerLink}>¿No tienes cuenta? Regístrate</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => navigation.navigate('Welcome' as any)}>
                        <Text style={styles.backLink}>← Volver a la Bienvenida</Text>
                    </TouchableOpacity>
                    
                    {isLoading && <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} style={styles.loading} />}
                </View>
            </TouchableWithoutFeedback>
        ) : (
            // Versión Web/Desktop: Solo View (sin TouchableWithoutFeedback)
            <View style={styles.container}>
                 <Text style={styles.title}>Iniciar Sesión</Text>
                
                <TextInput
                    style={styles.input}
                    placeholder="Email o Nombre" 
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor={COLORS.LIGHT_BROWN}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholderTextColor={COLORS.LIGHT_BROWN}
                />
                
                <View style={styles.buttonSpacing}>
                    <Button 
                        title={isLoading ? "Iniciando..." : "Entrar a Emai-App"}
                        onPress={handleLogin}
                        disabled={isLoading}
                        color={COLORS.PRIMARY_BROWN}
                    />
                </View>

                <TouchableOpacity onPress={() => navigation.navigate('Register' as any)}>
                    <Text style={styles.registerLink}>¿No tienes cuenta? Regístrate</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('Welcome' as any)}>
                    <Text style={styles.backLink}>← Volver a la Bienvenida</Text>
                </TouchableOpacity>
                
                {isLoading && <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} style={styles.loading} />}
            </View>
        )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 30,
        backgroundColor: COLORS.OFF_WHITE, // Fondo blanco roto
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: COLORS.PRIMARY_BROWN, // Título café
    },
    input: {
        height: 50,
        borderColor: COLORS.ACCENT_BROWN, // Borde café medio
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 15,
        backgroundColor: COLORS.WHITE,
        color: COLORS.TEXT_DARK,
    },
    buttonSpacing: {
        marginTop: 10,
        marginBottom: 20,
    },
    registerLink: {
        textAlign: 'center',
        color: COLORS.LIGHT_BROWN, // Link de acento
        marginTop: 10,
    },
    backLink: {
        textAlign: 'center',
        color: COLORS.TEXT_DARK,
        marginTop: 15,
        fontSize: 12,
    },
    loading: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        backgroundColor: 'rgba(245, 245, 245, 0.7)',
    }
});

export default LoginScreen;