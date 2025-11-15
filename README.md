# SI-PEMIKET (React Native + Expo)

<p align="center">
  <img src="src/asset/icons/logo.png" alt="SI-PEMIKET Logo" width="120" />
</p>

Aplikasi mobile sederhana untuk pemilihan ketua himpunan. Fitur utama meliputi autentikasi Firebase, penyimpanan sesi dengan MMKV, manajemen data mahasiswa di Firestore, voting kandidat dengan agregasi total suara real‑time, serta navigasi tab yang rapi.

## Fitur

- Autentikasi dengan Firebase Auth (email & password)
- Simpan sesi login lokal menggunakan MMKV (fallback ke AsyncStorage di Expo Go)
- Registrasi membuat data mahasiswa di Firestore (`mahasiswa/{uid}`)
- Halaman Profil menampilkan data mahasiswa dari Firestore
- Voting dua kandidat dengan pencegahan double vote per akun
- Total suara terkumpul yang diperbarui real‑time (`votes_stats/default`)
- Countdown pemilihan
- Navigasi menggunakan Bottom Tabs

## Teknologi

- React Native `0.81.x` + Expo `~54`
- Firebase SDK `^12`
- Firestore (document database)
- React Navigation `^7`
- MMKV (penyimpanan lokal cepat); fallback: AsyncStorage
- Komponen UI ringan (Modal, Button, Input)

## Prasyarat

- Node.js LTS
- Expo CLI (`npm i -g expo`)
- Android Studio atau Xcode (opsional untuk perangkat/emulator)
- Project Firebase aktif dengan Auth & Firestore

## Instalasi

1. Clone repository

   ```sh
   git clone <url-repository>
   cd ReactNativeUI
   ```

2. Install dependencies

   ```sh
   npm install
   ```

3. Konfigurasi Firebase

   - Isi konfigurasi Firebase di `app.json` bagian `expo.extra.firebase` (sudah disiapkan contoh)
   - Pastikan layanan Authentication dan Firestore aktif di Console Firebase

4. Menjalankan aplikasi

   ```sh
   npm run android  
   npm run ios      
   npm run start     
   ```

## Struktur Direktori (ringkas)

```
ReactNativeUI/
├─ App.js                     # Navigation Container & Tab Navigator
├─ app.json                   # Konfigurasi Expo (termasuk Firebase extra)
├─ src/
│  ├─ firebase/firebase.js    # Inisialisasi Firebase App, Auth, Firestore
│  ├─ storage/mmkv.js         # Abstraksi MMKV & kunci sesi
│  ├─ pages/
│  │  ├─ Home/index.js        # Beranda + Voting + Countdown
│  │  ├─ DataMahasiswa/index.js# Profil pengguna dari Firestore
│  │  ├─ Login/index.js       # Form login, simpan sesi ke MMKV
│  │  └─ Register/index.js    # Form registrasi, tulis data ke Firestore
│  └─ component/
│     ├─ voting/Voting.js     # Logika voting & agregasi suara
│     ├─ voting/ConfirmVoteModal.js
│     ├─ atoms/               # Button, Input
│     └─ timer/CountdownTimer.js
└─ package.json
```

## Skema Firestore

- `mahasiswa/{uid}`
  - `uid: string`
  - `nim: string` (14 digit)
  - `nama: string`
  - `email: string`
  - `jurusan: string`
  - `createdAt: timestamp`

- `votes_users/{uid}`
  - `candidateId: '1' | '2'`
  - `createdAt: timestamp`

- `votes/{docId}`
  - `uid: string`
  - `candidateId: '1' | '2'`
  - `nim: string | null`
  - `createdAt: timestamp`

- `votes_stats/default`
  - `candidate1: number`
  - `candidate2: number`

## Rules Firestore (disarankan)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /mahasiswa/{uid} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow create: if request.auth != null
                    && request.auth.uid == uid
                    && request.auth.uid == request.resource.data.uid;
      allow update, delete: if request.auth != null && request.auth.uid == uid;
    }

    match /votes_stats/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }

    match /votes_users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }

    match /votes/{docId} {
      allow create: if request.auth != null
                    && request.auth.uid == request.resource.data.uid
                    && (request.resource.data.candidateId in ['1','2'])
                    && request.resource.data.createdAt is timestamp;
      allow read: if request.auth != null;
      allow update, delete: if false;
    }
  }
}
```

## Alur Utama

- Registrasi: membuat akun Auth lalu menulis dokumen `mahasiswa/{uid}`
- Login: `signInWithEmailAndPassword`, simpan `{uid,email}` ke MMKV
- Profil: ambil `mahasiswa/{uid}` dan render di tampilan
- Voting:
  - Cek `votes_users/{uid}` untuk mencegah vote ulang
  - Simpan vote baru ke `votes`
  - Perbarui agregat `votes_stats/default` (increment) dan fallback re‑kalkulasi dari `votes`
  - Subscribe `votes_stats/default` untuk menampilkan total real‑time

## Perintah Pengembangan

- Jalankan di Android: `npm run android`
- Jalankan di iOS (macOS): `npm run ios`
- Mode dev: `npm run start`

## Catatan

- Jika menjalankan di Expo Go, MMKV akan fallback ke AsyncStorage
- Kredensial Firebase di aplikasi klien bersifat publik; tetap batasi akses data dengan Rules Firestore

## Lisensi
- Silakan tambahkan lisensi proyek (mis. MIT) sesuai kebutuhan