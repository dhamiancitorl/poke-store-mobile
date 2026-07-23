import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme, ActivityIndicator, View } from 'react-native';
import { useContext, useEffect } from 'react';


import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { AuthProvider, AuthContext } from '../context/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import { CartProvider } from '../context/CartContext';

SplashScreen.preventAutoHideAsync();

function RootLayoutContext() {
  const colorScheme = useColorScheme();
  const {user, isLoading} = useContext(AuthContext) as any;

  useEffect(()=> {
    if(!isLoading) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isLoading]);

  if(isLoading){
    return (
      <View style={{ flex:1, justifyContent:"center", alignItems:"center",backgroundColor: '#208AEF'}}>
        <ActivityIndicator size="large" color="#fffff"/>
      </View>
    );
  }
    if (!user) {
    return (
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        {/* <AnimatedSplashOverlay/> */}
        <LoginScreen />
      </ThemeProvider>
    );
  }
    return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* <AnimatedSplashOverlay/> */}
      <AppTabs />
    </ThemeProvider>
  );
} 

export default function TabLayout() {
  return (
    <AuthProvider>
      <CartProvider>
      <RootLayoutContext/>
      </CartProvider>
    </AuthProvider>
  );
}
