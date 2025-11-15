import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

const Button = ({ title, onPress, disabled, style, textStyle }) => {
    const isDisabled = typeof disabled === 'string' ? disabled === 'true' : !!disabled;
    return (
        <TouchableOpacity
            style={[styles.Button, isDisabled && styles.ButtonDisabled, style]}
            activeOpacity={0.8}
            onPress={onPress}
            disabled={isDisabled}
        >
            <Text style={[styles.label, textStyle]}>{title}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    Button: {
        height: 55,
        borderRadius: 10,
        backgroundColor: '#007AFF',
        paddingVertical: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 16,
        marginTop: 10,
    },
    ButtonDisabled: {
        backgroundColor: '#7FAAF9',
    },
    label: {
        fontSize: 16,
        color: '#FFF',
        fontWeight: '700',
    },
});

export default Button;