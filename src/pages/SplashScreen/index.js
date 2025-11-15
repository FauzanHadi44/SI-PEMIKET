import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { ILogo } from "../../asset";

const SplashScreen = () => {
    return (
        <View style={styles.container}>
            <Image source={ILogo} style={styles.logo} />
            <Text style={styles.name}>SI-PEMIKET</Text>
            <Text style={styles.tagline}>Sistem Informasi Pemilihan Ketua</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        width: 120,
        height: 120,
        resizeMode: 'contain',
    },
    name: {
        fontSize: 24,
        fontWeight: '800',
        color: '#000000',
        marginTop: 20,
    },
    tagline: {
        fontSize: 16,
        fontWeight: '400',
        color: '#000000',
        marginTop: 10,
    },
})

export default SplashScreen;