import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, getDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../../firebase/firebase';
import { ILogo } from '../../asset';

const DataMahasiswa = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const auth = getFirebaseAuth();
        const user = auth.currentUser;
        if (!user) {
          setError('Anda belum masuk.');
          setProfile(null);
          return;
        }
        const db = getDb();
        const ref = doc(db, 'mahasiswa', user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setProfile(snap.data());
        } else {
          setError('Profil tidak ditemukan.');
          setProfile(null);
        }
      } catch (e) {
        console.log(e);
        setError('Gagal memuat profil');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <View style={styles.contentHeader}>
            <View style={styles.headerLeft}>
              <Image source={ILogo} style={styles.logo} />
              <View style={styles.titleBox}>
                <Text style={styles.name}>SI-PEMIKET</Text>
                <Text style={styles.tagline}>Sistem Informasi Pemilihan Ketua</Text>
              </View>
            </View>
          </View>
          <View style={styles.headerSeparator} />
          <View style={styles.contentBanner}>
            <Text style={styles.bannerTitle}>Profil Akun</Text>
            <Text style={styles.bannerSubtitle}>Detail data akun mahasiswa</Text>
          </View>
          <View style={styles.contentHome}>
            <View style={styles.greetBox}>
              <Text style={styles.greetTitle}>Halo{profile?.nama ? `, ${profile.nama}` : ''}</Text>
              <Text style={styles.greetMeta}>{loading ? 'Memuat profil...' : (profile?.jurusan || '-')}</Text>
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {profile && (
              <View style={styles.profileCard}>
                <View style={styles.rowItem}>
                  <Text style={styles.label}>Nama</Text>
                  <Text style={styles.value}>{profile.nama || '-'}</Text>
                </View>
                <View style={styles.rowItem}>
                  <Text style={styles.label}>NIM</Text>
                  <Text style={styles.value}>{profile.nim || '-'}</Text>
                </View>
                <View style={styles.rowItem}>
                  <Text style={styles.label}>Email</Text>
                  <Text style={styles.value}>{profile.email || '-'}</Text>
                </View>
                <View style={styles.rowItem}>
                  <Text style={styles.label}>Jurusan</Text>
                  <Text style={styles.value}>{profile.jurusan || '-'}</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAFAFA' },
  scrollView: { flex: 1, backgroundColor: '#FAFAFA' },
  scrollContent: { paddingTop: 6, flexGrow: 1 },
  container: { flex: 1 },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginTop: 4,
    marginBottom: 6,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  titleBox: { marginLeft: 12, paddingTop: 2 },
  logo: { width: 42, height: 42, resizeMode: 'contain' },
  name: { fontSize: 18, fontWeight: '800', color: '#1A2B48', letterSpacing: 0.2 },
  tagline: { fontSize: 12, color: '#5A6B85', marginTop: 2, letterSpacing: 0.15 },
  headerSeparator: {
    height: 1,
    backgroundColor: '#e4e2e2ff',
    marginHorizontal: 16,
    marginBottom: 8,
    opacity: 0.9,
  },
  contentBanner: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FAFAFA',
    marginBottom: 8,
  },
  bannerTitle: { fontSize: 26, fontWeight: '800', color: '#1A2B48', letterSpacing: 0.15, lineHeight: 32 },
  bannerSubtitle: { fontSize: 15, color: '#5A6B85', marginTop: 6, letterSpacing: 0.1, lineHeight: 22 },
  contentHome: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: '#EEF1F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
    marginTop: 8,
    flexGrow: 1,
    paddingBottom: 24,
  },
  greetBox: {
    borderWidth: 1,
    borderColor: '#EEF1F6',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  greetTitle: { fontSize: 16, fontWeight: '800', color: '#1A2B48' },
  greetMeta: { fontSize: 13, color: '#5A6B85', marginTop: 4 },
  error: { color: '#D0021B', marginBottom: 8 },
  profileCard: {
    borderWidth: 1,
    borderColor: '#EEF1F6',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  label: { fontSize: 14, color: '#5A6B85' },
  value: { fontSize: 15, color: '#1A2B48', fontWeight: '700' },
});

export default DataMahasiswa;