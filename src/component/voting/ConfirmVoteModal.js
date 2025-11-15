import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Modal from 'react-native-modal';
import Button from '../atoms/button';

const ConfirmVoteModal = ({
  isVisible,
  variant = 'confirm',
  nim,
  candidateId,
  message,
  title,
  onConfirm,
  onCancel,
}) => {
  const isConfirm = variant === 'confirm';
  const visible = typeof isVisible === 'string' ? isVisible === 'true' : !!isVisible;
  const computedTitle = title || (isConfirm ? 'Konfirmasi Pilihan' : variant === 'success' ? 'Sukses!' : 'Gagal');
  const computedMessage = message || (isConfirm
    ? `Anda${nim ? ` (NIM: ${nim})` : ''} akan memilih Kandidat ${candidateId}.\nApakah Anda yakin?`
    : variant === 'success'
      ? 'Suara Anda telah berhasil dicatat. Terima kasih!'
      : 'Terjadi kesalahan. Periksa input Anda dan coba lagi.');

  return (
    <Modal isVisible={visible} onBackdropPress={onCancel}>
      <View style={styles.modalContent}>
        <Text style={styles.title}>{computedTitle}</Text>
        <Text style={styles.message}>{computedMessage}</Text>

        <View style={styles.buttonContainer}>
          {isConfirm ? (
            <>
              <Button
                title="Batal"
                onPress={onCancel}
                style={[styles.button, styles.cancelButton]}
                textStyle={styles.cancelButtonText}
              />
              <Button
                title="Ya, Vote!"
                onPress={onConfirm}
                style={[styles.button, styles.confirmButton]}
              />
            </>
          ) : (
            <Button
              title="OK"
              onPress={onConfirm || onCancel}
              style={[styles.button, styles.confirmButton]}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContent: {
    backgroundColor: 'white',
    padding: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 4,
    color: '#555',
    lineHeight: 22,
  },
  bold: {
    fontWeight: 'bold',
    color: '#000',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    width: '100%',
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
    marginTop: 0,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ConfirmVoteModal;