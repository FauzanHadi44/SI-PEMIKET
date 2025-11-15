import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Image, ScrollView, Alert } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { ILogo } from "../../asset"; 
import { Voting } from "../../component";
import CountdownTimer from "../../component/timer/CountdownTimer";
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { getDb } from '../../firebase/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirebaseAuth } from '../../firebase/firebase';
import { remove, sessionKeys } from '../../storage/mmkv';
import { useNavigation } from '@react-navigation/native';

const electionEndTime = new Date("2025-11-17T23:59:59+07:00");

const Home = () => {
    const [mahasiswa, setMahasiswa] = useState([]);
    const [loadingMhs, setLoadingMhs] = useState(false);
    const [current, setCurrent] = useState(null);
    const [loadingUser, setLoadingUser] = useState(false);
    const navigation = useNavigation();
    useEffect(() => {
        const load = async () => {
            setLoadingMhs(true);
            try {
                const db = getDb();
                const snap = await getDocs(collection(db, 'mahasiswa'));
                const items = [];
                snap.forEach(d => items.push({ id: d.id, ...d.data() }));
                setMahasiswa(items);
            } catch (e) {
                console.log(e);
            } finally {
                setLoadingMhs(false);
            }
        };
        const auth = getFirebaseAuth();
        const unsub = onAuthStateChanged(auth, async (user) => {
            if (user) {
                load();
                try {
                    setLoadingUser(true);
                    const db = getDb();
                    const ref = doc(db, 'mahasiswa', user.uid);
                    const snap = await getDoc(ref);
                    setCurrent(snap.exists() ? snap.data() : null);
                } catch (e) {
                    console.log(e);
                } finally {
                    setLoadingUser(false);
                }
            } else {
                setMahasiswa([]);
                setCurrent(null);
            }
        });
        return () => unsub();
    }, []);
    const handleLogout = () => {
        Alert.alert('Konfirmasi', 'Anda yakin keluar?', [
            { text: 'Batal', style: 'cancel' },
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
                        <Text style={styles.bannerTitle}>Waktunya Memilih Ketua Himpunan!</Text>
                        <Text style={styles.bannerSubtitle}>Berikan Suara Terbaikmu Sekarang!</Text>
                    </View>
                    <View style={styles.contentHome}>
                        <View style={styles.greetBox}>
                            <Text style={styles.greetTitle}>Selamat Datang{current?.nama ? `, ${current.nama}` : ''}</Text>
                            <Text style={styles.greetMeta}>{loadingUser ? 'Memuat profil...' : (current?.jurusan || '-')}</Text>
                        </View>
                        <Voting />
                        <View style={styles.countdownContainer}>
                            <CountdownTimer targetDate={electionEndTime} />
                        </View>
                    </View>
                </View> 
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FAFAFA',
    },
    scrollView: {
        flex: 1,
        backgroundColor: '#FAFAFA',
    },
    container: {
        flex: 1,
        backgroundColor: '#FAFAFA',
    },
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
    scrollContent: {
        paddingTop: 6,
    },
    titleBox: {
        marginLeft: 12,
        paddingTop: 2,
    },
    logo: {
        width: 42,
        height: 42,
        resizeMode: 'contain',
    },
    name: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A2B48',
        letterSpacing: 0.2,
    },
    tagline: {
        fontSize: 12,
        color: '#5A6B85',
        marginTop: 2,
        letterSpacing: 0.15,
    },
    contentBanner: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#FAFAFA',
        marginBottom: 8,
    },
    bannerTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1A2B48',
        letterSpacing: 0.15,
        lineHeight: 32,
    },
    bannerSubtitle: {
        fontSize: 15,
        color: '#5A6B85',
        marginTop: 6,
        letterSpacing: 0.1,
        lineHeight: 22,
    },
    headerSeparator: {
        height: 1,
        backgroundColor: '#e4e2e2ff',
        marginHorizontal: 16,
        marginBottom: 8,
        opacity: 0.9,
    },
    countdownContainer: {
        alignItems: 'center', 
        width: '100%',
    },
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
    },
    greetBox: {
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    greetTitle: { fontSize: 18, fontWeight: '800', color: '#1A2B48' },
    greetMeta: { fontSize: 16, color: '#5A6B85', marginTop: 4 },
})

export default Home;
