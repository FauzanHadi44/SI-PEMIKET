import React, { useEffect, useState } from "react";
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Alert, Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Home from './src/pages/Home';
import SplashScreen from './src/pages/SplashScreen';
import Login from './src/pages/Login';
import Register from './src/pages/Register';
import Logout from './src/pages/Logout';
import DataMahasiswa from './src/pages/DataMahasiswa';
import { signOut } from 'firebase/auth';
import { getFirebaseAuth } from './src/firebase/firebase';
import { remove, sessionKeys } from './src/storage/mmkv';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const confirmLogout = (tabNavigation) => {
    Alert.alert('Konfirmasi', 'Anda yakin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: async () => {
        try {
          const auth = getFirebaseAuth();
          await signOut(auth);
        } catch {}
        await remove(sessionKeys.user);
        tabNavigation.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] });
      }}
    ]);
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1A2B48',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          height: 56,
          borderTopWidth: 0,
          borderTopColor: 'transparent',
          elevation: 0,
          shadowOpacity: 0,
          shadowColor: 'transparent',
        },
        tabBarLabelStyle: { fontSize: 12 },
        tabBarIconStyle: { marginTop: -20 },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName = 'circle-outline';
          if (route.name === 'Home') iconName = focused ? 'home-variant' : 'home-variant-outline';
          else if (route.name === 'Profile') iconName = focused ? 'account' : 'account-outline';
          else if (route.name === 'Logout') iconName = 'logout-variant';
          return <MaterialCommunityIcons name={iconName} color={color} size={size || 24} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Profile" component={DataMahasiswa} options={{ tabBarLabel: 'Profil' }} />
      <Tab.Screen
        name="Logout"
        component={Logout}
        options={{ tabBarLabel: 'Keluar' }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            confirmLogout(navigation);
          },
        })}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(t);
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
