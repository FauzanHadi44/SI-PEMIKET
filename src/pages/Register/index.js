import React, { useState } from "react";
import { View, Text, StyleSheet, Image, ScrollView, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from "@react-navigation/native";
import { ILogo } from "../../asset";
import { Input, Button } from "../../component";
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseAuth, getDb } from '../../firebase/firebase';

const Register = () => {
  const navigation = useNavigation();
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailChange = (text) => {
    setEmail(text || "");
  };
  const handleNimChange = (text) => {
    const digits = (text || '').replace(/\D/g, '').slice(0, 14);
    setNim(digits);
  };

  const handleSubmit = async () => {
    setError("");
    const n = (nama || "").trim();
    const e = (email || "").trim();
    const i = (nim || "").trim();
    const p = password;
    const j = (jurusan || "").trim();
    const valid = /\S+@\S+\.\S+/.test(e);
    if (!n || !i || i.length !== 14 || !e || !valid || !p || !j) {
      setError("Semua field wajib diisi. NIM 14 digit & email valid.");
      return;
    }
    setLoading(true);
    try {
      const auth = getFirebaseAuth();
      const db = getDb();
      const cred = await createUserWithEmailAndPassword(auth, e, p);
      const uid = cred.user.uid;
      const ref = doc(collection(db, 'mahasiswa'), uid);
      await setDoc(ref, { uid, nim: i, nama: n, email: e, jurusan: j, createdAt: serverTimestamp() });
      Alert.alert('Registrasi berhasil', 'Akun Anda telah dibuat. Silakan login.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (err) {
      console.log(err);
      setError(err?.message || 'Gagal mendaftar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 16 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <View style={styles.headerContainer}>
              <Image source={ILogo} style={styles.logo} />
              <Text style={styles.name}>SI-PEMIKET</Text>
              <Text style={styles.tagline}>Daftar Akun Baru</Text>
            </View>
          <View style={styles.inputContainer}>
            <Input
              label="Nama Lengkap"
              placeholder="Masukkan nama lengkap"
              value={nama}
              onChangeText={setNama}
              autoCapitalize="words"
            />
            <Input
              label="NIM"
              placeholder="NIM 14 digit"
              value={nim}
              onChangeText={handleNimChange}
              keyboardType="numeric"
              maxLength={14}
              autoCapitalize="none"
            />
            <Input
              label="Email"
              placeholder="Masukkan email"
              value={email}
              onChangeText={handleEmailChange}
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
              <Input
                label="Jurusan"
                placeholder="Masukkan jurusan"
                value={jurusan}
                onChangeText={setJurusan}
                autoCapitalize="words"
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </View>
            <Button title={loading ? "Memproses..." : "Daftar"} onPress={handleSubmit} disabled={loading} />
            <Text style={styles.loginText}>
              Sudah punya akun? <Text style={styles.loginLink} onPress={() => navigation.navigate("Login")}>Masuk</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  keyboardAvoiding: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 80, paddingBottom: 24, flexGrow: 1 },
  container: { flex: 1 },
  headerContainer: { alignItems: "center", marginBottom: 12 },
  logo: { width: 96, height: 96, resizeMode: "contain", marginBottom: 8 },
  name: { fontSize: 24, fontWeight: "800", color: "#1A2B48" },
  tagline: { fontSize: 13, color: "#5A6B85", marginTop: 4 },
  inputContainer: { marginTop: 16 },
  error: { marginLeft: 20, color: "#D0021B", fontSize: 12 },
  loginText: { marginTop: 16, fontSize: 14, color: "#5A6B85", marginLeft: 20 },
  loginLink: { color: "#1A2B48", fontWeight: "600" },
});

export default Register;