import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { ICalon1, ICalon2 } from '../../asset';
import Button from '../atoms/button';
import ConfirmVoteModal from './ConfirmVoteModal';
import { collection, serverTimestamp, doc, setDoc, updateDoc, onSnapshot, getDoc, getDocs, increment, runTransaction, query, where, getCountFromServer } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../../firebase/firebase';

const Voting = ({ onVoted }) => {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [modalVariant, setModalVariant] = useState('confirm');
  const [modalMessage, setModalMessage] = useState('');
  const [votes1, setVotes1] = useState(0);
  const [votes2, setVotes2] = useState(0);
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    const db = getDb();
    const statsRef = doc(db, 'votes_stats', 'default');
    setLoadingStats(true);
    const refreshStatsFromVotes = async () => {
      try {
        const q1 = query(collection(db, 'votes'), where('candidateId', '==', '1'));
        const q2 = query(collection(db, 'votes'), where('candidateId', '==', '2'));
        const c1Snap = await getCountFromServer(q1);
        const c2Snap = await getCountFromServer(q2);
        const c1 = c1Snap.data().count || 0;
        const c2 = c2Snap.data().count || 0;
        await setDoc(statsRef, { candidate1: c1, candidate2: c2 }, { merge: true });
        setVotes1(c1);
        setVotes2(c2);
      } catch {}
    };
    const unsub = onSnapshot(
      statsRef,
      (snap) => {
        const data = snap.exists() ? (snap.data() || {}) : {};
        setVotes1(data.candidate1 || 0);
        setVotes2(data.candidate2 || 0);
        setLoadingStats(false);
      },
      async () => {
        try {
          const s = await getDoc(statsRef);
          const d = s.exists() ? (s.data() || {}) : {};
          setVotes1(d.candidate1 || 0);
          setVotes2(d.candidate2 || 0);
        } catch {}
        await refreshStatsFromVotes();
        setLoadingStats(false);
      }
    );
    refreshStatsFromVotes();
    return () => unsub();
  }, []);

  const handleCandidatePress = (id) => {
    setSelectedCandidate((prev) => (prev === id ? null : id));
  };

  const handleVote = () => {
    if (!selectedCandidate) {
      setModalVariant('error');
      setModalMessage('Harap pilih salah satu kandidat.');
      setModalVisible(true);
      return;
    }
    setModalVariant('confirm');
    setModalMessage('');
    setModalVisible(true);
  };

  const handleConfirm = async () => {
    try {
      const auth = getFirebaseAuth();
      const user = auth.currentUser;
      if (!user) {
        setModalVariant('error');
        setModalMessage('Anda belum masuk. Silakan login terlebih dahulu.');
        return;
      }
      const db = getDb();
      const uid = user.uid;
      const cid = selectedCandidate;

      const userVoteRef = doc(db, 'votes_users', uid);
      const existing = await getDoc(userVoteRef);
      if (existing.exists()) {
        setModalVariant('error');
        setModalMessage('Anda sudah memberikan suara. Terima kasih!');
        return;
      }

      let nimFromProfile = null;
      try {
        const profSnap = await getDoc(doc(db, 'mahasiswa', uid));
        nimFromProfile = profSnap.exists() ? (profSnap.data()?.nim || null) : null;
      } catch {}

      const statsRef = doc(db, 'votes_stats', 'default');
      const voteRef = doc(collection(db, 'votes'));
      await runTransaction(db, async (tx) => {
        const existSnap = await tx.get(userVoteRef);
        if (existSnap.exists()) {
          throw new Error('already_voted');
        }
        const statsSnap = await tx.get(statsRef);
        if (!statsSnap.exists()) {
          tx.set(statsRef, { candidate1: 0, candidate2: 0 });
        }
        tx.set(userVoteRef, { candidateId: cid, createdAt: serverTimestamp() });
        tx.set(voteRef, { uid, candidateId: cid, nim: nimFromProfile, createdAt: serverTimestamp() });
        if (cid === '1') {
          tx.update(statsRef, { candidate1: increment(1) });
        } else {
          tx.update(statsRef, { candidate2: increment(1) });
        }
      });
      await refreshStatsFromVotes();

      setSelectedCandidate(null);
      setModalVariant('success');
      setModalMessage('Suara Anda telah berhasil dicatat dan disimpan. Terima kasih!');
      if (onVoted) onVoted();
    } catch (e) {
      if (e && String(e.message).includes('already_voted')) {
        setModalVariant('error');
        setModalMessage('Anda sudah memberikan suara. Terima kasih!');
      } else {
        setModalVariant('error');
        setModalMessage('Terjadi kesalahan saat menyimpan suara. Coba lagi.');
      }
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Pilih Kandidat</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.card, selectedCandidate === '1' && styles.cardSelected]}
          activeOpacity={0.9}
          onPress={() => handleCandidatePress('1')}
        >
          <Image source={ICalon1} style={styles.image} />
          <Text style={styles.name}>Kandidat 1</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.card, selectedCandidate === '2' && styles.cardSelected]}
          activeOpacity={0.9}
          onPress={() => handleCandidatePress('2')}
        >
          <Image source={ICalon2} style={styles.image} />
          <Text style={styles.name}>Kandidat 2</Text>
        </TouchableOpacity>
      </View>
      <Button title="Kirim Suara" onPress={handleVote} />
      <View style={styles.statsContainer}>
        <View style={styles.separator} />
        <Text style={styles.statsTitle}>Total Suara Terkumpul</Text>
        <View style={styles.statsRow}>
          <Text style={styles.statsCandidate}>Kandidat 1</Text>
          <Text style={styles.statsCount}>{votes1}</Text>
        </View>
        <View style={styles.statsRow}>
          <Text style={styles.statsCandidate}>Kandidat 2</Text>
          <Text style={styles.statsCount}>{votes2}</Text>
        </View>
        {loadingStats ? null : null}
      </View>
      <ConfirmVoteModal
        isVisible={isModalVisible}
        variant={modalVariant}
        candidateId={selectedCandidate}
        message={modalMessage}
        onConfirm={() => {
          if (modalVariant === 'confirm') {
            handleConfirm();
          } else {
            setModalVisible(false);
          }
        }}
        onCancel={handleCancel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    width: '48%',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#EEE',
  },
  cardSelected: {
    borderColor: '#007AFF',
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A2B48',
  },
  statsContainer: {
    marginTop: 16,
    marginHorizontal: 4,
  },
  separator: {
    borderTopWidth: 1,
    borderTopColor: '#E6E9EF',
    marginBottom: 12,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#5A6B85',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  statsCandidate: {
    fontSize: 16,
    color: '#1A2B48',
    fontWeight: '600',
  },
  statsCount: {
    fontSize: 14,
    fontWeight: '800',
    color: '#007AFF',
  },
});

export default Voting;