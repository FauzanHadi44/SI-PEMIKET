import React, { useRef, useState } from "react";
import { View, TextInput, StyleSheet, Text, Pressable} from "react-native";

const AtomicInput = ({ label, value, onChangeText, placeholder, style, error, secureTextEntry = false, keyboardType = 'default', maxLength, autoCapitalize = 'none',}) => {
    const [focused, setFocused] = useState(false);
    const hasError = Boolean(error);
    const isSecure = typeof secureTextEntry === 'string' ? secureTextEntry === 'true' : !!secureTextEntry;

    const inputRef = useRef(null);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <Pressable
                onPress={() => inputRef.current?.focus()}
                style={[
                    styles.inputContainer,
                    focused && styles.inputContainerFocused,
                    hasError && styles.inputContainerError,
                ]}
            >
                <TextInput
                    ref={inputRef}
                    style={[styles.input, style]}
                    placeholder={placeholder}
                    value={value}
                    onChangeText={onChangeText}
                    keyboardType={keyboardType}
                    maxLength={maxLength}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholderTextColor="#A3AEC2"
                    secureTextEntry={isSecure}
                    autoCapitalize={autoCapitalize}
                    autoCorrect={false}
                />
            </Pressable>
            {hasError && (
                <Text style={styles.helper}>{error}</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 16,
        marginBottom: 16,
    },
    label: {
        marginVertical: 6,
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
    },
    inputContainer: {
        borderWidth: 1,
        borderColor: '#D7DEEA',
        borderRadius: 12,
        height: 55,
        backgroundColor: 'white',
        paddingHorizontal: 15,
        justifyContent: 'center',
        marginTop: 8,
        zIndex: 1,
    },
    inputContainerFocused: {
        borderColor: '#007AFF',
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
        elevation: 2,
    },
    inputContainerError: {
        borderColor: '#D0021B',
    },
    input: {
        fontSize: 16,
        color: '#333',
    },
    helper: {
        marginTop: 6,
        marginHorizontal: 5,
        fontSize: 12,
        color: '#D0021B',
    },
});

/*
// Opsional: Tambahkan PropTypes untuk validasi di JavaScript
AtomicInput.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    onChangeText: PropTypes.func.isRequired,
    placeholder: PropTypes.string,
    style: PropTypes.object,
    error: PropTypes.string,
    secureTextEntry: PropTypes.bool,
    keyboardType: PropTypes.string,
    maxLength: PropTypes.number,
    autoCapitalize: PropTypes.oneOf(['none', 'sentences', 'words', 'characters']),
};
*/

export default AtomicInput;