import React,{ createContext, useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext({});

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkUserSession = async () => {
            try {
                const storedUser = await AsyncStorage.getItem('@pokemon_user_session');
                if(storedUser) {
                    setUser(JSON.parse(storedUser));
                }
            }catch (error) {
                console.error('Error al leer la sesion de AsyncStorage: ', error);
            } finally {
                setIsLoading(false);
            }
        };
        checkUserSession();
    },[]);

      // Función de Login (simulado/dummy)
    const login = async (email, password) => {
        try{
            const userData = { email, token: 'session-token-pokemon-12345'};
            await AsyncStorage.setItem('@pokemon_user_session', JSON.stringify(userData));
            setUser(userData);
        } catch (error) {
            console.error('Error al guardar la sesion de login:', error);
            throw new Error('No se pudo iniciar sesion');
        }

    };
    // funcion de logout
    const logout = async() => {
        try {
            await AsyncStorage.removeItem('@pokemon_user_session');
            setUser(null);
        } catch(error) {
            console.error('Error al eliminar la sesion: ', error);
        }
    };

    return (
        <AuthContext.Provider value={{user, isLoading, login, logout}}>
        {children}
        </AuthContext.Provider>
    );

};
