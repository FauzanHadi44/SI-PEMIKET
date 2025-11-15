import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { signOut } from 'firebase/auth';
import { getFirebaseAuth } from '../../firebase/firebase';
import { remove, sessionKeys } from '../../storage/mmkv';

const Logout = () => {
  const navigation = useNavigation();

  const confirm = () => {
    Alert.alert('Konfirmasi', 'Anda yakin keluar?', [
      { text: 'Batal', style: 'cancel', onPress: () => navigation.navigate('Home') },
      { text: 'Keluar', style: 'destructive', onPress: async () => {
        try {
          const auth = getFirebaseAuth();
          await signOut(auth);
        } catch {}
        await remove(sessionKeys.user);
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      }}
    ]);
  };

  useFocusEffect(
    useCallback(() => {
      confirm();
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Tekan tab Logout untuk keluar dari akun.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  text: { color: '#334155' }
});

export default Logout;