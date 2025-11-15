import React, { useState } from "react";
import { View, Text, StyleSheet, Image, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ILogo } from "../../asset";
import { Input, Button } from "../../component";
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getFirebaseAuth } from '../../firebase/firebase';
import { saveJSON, sessionKeys } from '../../storage/mmkv';

const Login = ({ onSubmit }) => {
    const navigation = useNavigation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async () => {
        setError("");
        const e = (email || '').trim();
        const p = password;
        const valid = /\S+@\S+\.\S+/.test(e);
        if (!e || !valid || !p) {
            setError("Email valid dan kata sandi wajib diisi.");
            return;
        }
        setLoading(true);
        try {
            const auth = getFirebaseAuth();
            const cred = await signInWithEmailAndPassword(auth, e, p);
            const user = cred.user;
            saveJSON(sessionKeys.user, { uid: user.uid, email: user.email });
            Alert.alert('Login berhasil', 'Selamat datang!', [
              { text: 'OK', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }) }
            ]);
        } catch (err) {
            console.log(err);
            Alert.alert('Login gagal', err?.message || 'Terjadi kesalahan.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <Image source={ILogo} style={styles.logo} />
                <Text style={styles.name}>SI-PEMIKET</Text>
                <Text style={styles.tagline}>Sistem Informasi Pemilihan Ketua</Text>
            </View>
            <View style={styles.inputContainer}>
                <Input
                    label="Email"
                    placeholder="Masukkan email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
                <Input
                    label="Kata Sandi"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={true}
                    autoCapitalize="none"
                />
                {error ? <Text style={styles.error}>{error}</Text> : null}
            </View>
            <Button title={loading ? "Memproses..." : "Masuk"} onPress={handleSubmit} disabled={loading} />
            <Text style={styles.registerText}>
                Belum punya akun? <Text style={styles.registerLink} onPress={() => navigation.navigate('Register')}>Daftar di sini</Text>
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingTop: 100 },
    headerContainer: { alignItems: 'center', marginBottom: 12 },
    logo: { width: 96, height: 96, resizeMode: 'contain', marginBottom: 8 },
    name: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1A2B48',
    },
    tagline: {
        fontSize: 13,
        color: '#5A6B85',
        marginTop: 4,
    },
    inputContainer: { marginTop: 16 },
    error: { marginLeft: 20, color: '#D0021B', fontSize: 12 },
    registerText: { marginTop: 16, fontSize: 14, color: '#5A6B85', marginLeft: 20 },
    registerLink: { color: '#1A2B48', fontWeight: '600' },
})

export default Login;
