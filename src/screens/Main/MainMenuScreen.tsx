// src/screens/Main/MainMenuScreen.tsx (CÓDIGO FINALMENTE CORREGIDO)
import React, { useState, useEffect, useLayoutEffect } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, 
    Alert, ActivityIndicator, ScrollView, StatusBar, Platform // <--- ¡PLATFORM CORREGIDO!
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types'; 
import { useAuth } from '../../contexts/AuthContext'; 
import { COLORS } from '../../styles/colors'; 
import ProfileHeaderButton from '../../components/ProfileHeaderButton'; 

type MainMenuScreenProps = NativeStackScreenProps<MainStackParamList, 'MainMenu'>;

const menuActions = [
    { title: 'Gestionar Cursos', icon: '📚', screen: 'Courses' },
    { title: 'Crear Nuevo Examen', icon: '📝', screen: 'ExamsForm' },
    { title: 'Escanear Exámenes', icon: '📱', screen: 'ScanExam' },
    { title: 'Análisis IA', icon: '🧠', screen: 'Methodology' },
];

const MainMenuScreen: React.FC<MainMenuScreenProps> = ({ navigation }) => {
    const { user, isLoading: isAuthLoading } = useAuth();
    
    // 1. Configurar el encabezado usando useLayoutEffect
    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: true,
            headerTitle: 'Colegio Nuestra Señora del Carmen',
            headerTitleStyle: {
                fontWeight: 'bold',
                fontSize: 17,
                color: COLORS.WHITE,
            },
            
            // EL BOTÓN DE PERFIL VA AQUÍ (Derecha)
            headerRight: () => (
                <View style={styles.headerRightWrapper}>
                    <ProfileHeaderButton />
                </View>
            ),
            headerLeft: () => null, 
            
            headerStyle: { 
                backgroundColor: COLORS.PRIMARY_BROWN,
                paddingTop: Platform.OS === 'ios' ? 60 : 0, 
                height: Platform.OS === 'ios' ? 116 : 70, 
            } as any, 
            
            headerTintColor: COLORS.WHITE,
        });
    }, [navigation]);

    if (isAuthLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.PRIMARY_BROWN} />
                <Text style={styles.loadingText}>Verificando usuario...</Text>
            </View>
        );
    }

    const userName = user?.name?.split(' ')[0] || 'Docente';

    const handleMainAction = () => {
        navigation.navigate('Courses');
    };
    
    return (
        <SafeAreaView style={styles.fullContainer}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.PRIMARY_BROWN} />
            
            <ScrollView contentContainerStyle={styles.scrollViewContent}>
                
                <View style={styles.welcomeSection}>
                    <Text style={styles.greeting}>¡Hola, {userName}!</Text>
                    <Text style={styles.subtitle}>Panel de Control Emai-App</Text>
                </View>

                {/* Grid de botones de acción */}
                <View style={styles.buttonGrid}>
                    {menuActions.map((item) => (
                        <TouchableOpacity
                            key={item.screen}
                            style={styles.menuButton}
                            // Usamos 'as any' para navegar, ya que 'Courses' no requiere parámetros
                            onPress={() => navigation.navigate(item.screen as keyof MainStackParamList, {} as any)}
                        >
                            <Text style={styles.buttonIcon}>{item.icon}</Text>
                            <Text style={styles.buttonText}>{item.title}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                
                <View style={{ height: 100 }} />
            </ScrollView>
            
            {/* BOTÓN FLOTANTE CENTRAL */}
            <TouchableOpacity 
                style={styles.fab} 
                onPress={handleMainAction}
                activeOpacity={0.7}
            >
                <Text style={styles.fabText}>+</Text>
                <Text style={styles.fabLabel}>Gestionar Cursos</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    fullContainer: {
        flex: 1,
        backgroundColor: COLORS.OFF_WHITE, 
    },
    headerRightWrapper: {
        // 1. Ocupar el espacio vertical completo del Header
        flex: 0, 
        // 2. Usar padding para crear separación del borde
        paddingRight: 5, 
        marginLeft: 5,
        marginBottom: 0,
        // 3. Ajustar la posición vertical
        justifyContent: 'center', // Alinea verticalmente al centro
        // 4. Aseguramos que la alineación horizontal no interfiera (aunque headerRight la maneja)
        alignItems: 'flex-end', // Opcional, asegura el pegado a la derecha
    },
    scrollViewContent: {
        padding: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.OFF_WHITE,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: COLORS.TEXT_DARK,
    },
    welcomeSection: {
        marginBottom: 30,
        marginTop: Platform.OS === 'ios' ? 10 : 0, 
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.PRIMARY_BROWN, 
    },
    subtitle: {
        fontSize: 18,
        color: COLORS.LIGHT_BROWN, 
        marginTop: 5,
        fontWeight: '600',
    },
    buttonGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    menuButton: {
        width: '48%', 
        height: 140, 
        backgroundColor: COLORS.ACCENT_BROWN, 
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
    },
    buttonIcon: {
        fontSize: 30,
        marginBottom: 8,
        color: COLORS.WHITE,
    },
    buttonText: {
        color: COLORS.WHITE, 
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        left: '50%',
        transform: [{ translateX: -100 }], 
        width: 200,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.PRIMARY_BROWN, 
        borderRadius: 30,
        elevation: 8,
        flexDirection: 'row',
        paddingHorizontal: 15,
    },
    fabText: {
        fontSize: 30,
        color: COLORS.WHITE,
        fontWeight: 'bold',
        lineHeight: 30,
        marginRight: 8,
    },
    fabLabel: {
        fontSize: 14,
        color: COLORS.WHITE,
        fontWeight: 'bold',
    }
});

export default MainMenuScreen;