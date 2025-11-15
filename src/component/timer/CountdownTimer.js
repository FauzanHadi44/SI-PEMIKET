import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const formatNumber = (num) => String(num).padStart(2, '0');

const CountdownTimer = ({ targetDate }) => {
    const [timeLeft, setTimeLeft] = useState(null);
    const [isFinished, setIsFinished] = useState(false);

    useEffect(() => {
        const calculateTimeLeft = () => {
        const difference = targetDate.getTime() - new Date().getTime();

        if (difference <= 0) {
            setIsFinished(true);
            setTimeLeft({ days: '00', hours: '00', minutes: '00', seconds: '00' });
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        setTimeLeft({
            days: formatNumber(days),
            hours: formatNumber(hours),
            minutes: formatNumber(minutes),
            seconds: formatNumber(seconds),
        });
        };

        calculateTimeLeft();

        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [targetDate]); 

    const title = isFinished ? "Pemilihan Telah Berakhir" : "Pemilihan Berakhir Dalam:";

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            {timeLeft && (
                <View style={styles.timerContainer}>
                    <View style={styles.timeBox}>
                        <Text style={styles.timeText}>{timeLeft.days}</Text>
                    </View>
                    <Text style={styles.colon}>:</Text>
                
                    <View style={styles.timeBox}>
                        <Text style={styles.timeText}>{timeLeft.hours}</Text>
                    </View>
                    <Text style={styles.colon}>:</Text>

                    <View style={styles.timeBox}>
                        <Text style={styles.timeText}>{timeLeft.minutes}</Text>
                    </View>
                    <Text style={styles.colon}>:</Text>

                    <View style={styles.timeBox}>
                        <Text style={styles.timeText}>{timeLeft.seconds}</Text>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '90%',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginVertical: 15,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 15,
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    timeBox: {
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 12,
        minWidth: 50, 
        alignItems: 'center',
    },
    timeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fc0101f6',
    },
    colon: {
        fontSize: 24,
        fontWeight: 'bold',
        marginHorizontal: 8,
        color: '#fc0101f6',
    },
});

export default CountdownTimer; 