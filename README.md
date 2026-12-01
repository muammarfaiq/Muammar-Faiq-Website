# Panduan menjalankan situs Muammar Faiq

Situs portfolio statis (`index.html`, `content.json`, `assets/`) plus CMS di `/admin`. Login dan penyimpanan CMS berjalan lewat fungsi di folder `api/` (Vercel). Tidak ada `package.json` dan tidak ada dependensi npm: API hanya memakai modul bawaan Node.js.

Jangan menulis password, token, atau hash di file ini, di chat, atau di repo.

Dokumen terkait: `CMS-SETUP.md` (akses CMS), `HANDOVER.md` (serah terima lengkap).

## Yang dibutuhkan

| Kebutuhan | Untuk apa |
|---|---|
| Browser modern | Melihat situs |
| [Node.js](https://nodejs.org) 18 atau lebih baru | Alat hash password dan Vercel CLI. Cek dengan `node -v`. |
| [Vercel CLI](https://vercel.com/docs/cli) | Menjalankan situs **beserta** API login/CMS di komputer sendiri |
| Akun GitHub + token | Hanya kalau CMS harus bisa menyimpan perubahan |

Preview tampilan publik tidak butuh Vercel, token, atau password.

## 1. Menjalankan tampilan situs (tanpa CMS)

Dari folder repo:

```bash
npx --yes serve .
```

Buka alamat yang dicetak di terminal, biasanya `http://localhost:3000`.

`index.html` mengambil isi dari `content.json`. Membuka file lewat `file://` sering gagal memuat file itu, jadi pakai server lokal seperti di atas.

Halaman admin pada server statis hanya tampilan. Tombol login dan **Save changes** membutuhkan API di langkah 2. Di server statis buka `http://localhost:3000/admin.html` (Vercel yang memakai `cleanUrls` juga menerima `/admin`).

## 2. Menjalankan situs beserta CMS

### Pasang CLI dan masuk ke Vercel

```bash
npm install -g vercel
vercel login
```

`npx vercel` juga bisa dipakai tanpa instal global.

### Siapkan environment variable

Buat file `.env.local` di akar repo (file ini jangan di-commit):

```bash
GITHUB_TOKEN=
ADMIN_PASSWORD_HASH=
SESSION_SECRET=
GITHUB_REPO=
GITHUB_BRANCH=main
```

| Key | Isi |
|---|---|
| `GITHUB_TOKEN` | Fine-grained token GitHub: hanya repo ini, permission **Contents: Read and write**. Tanpa token, login bisa jalan tetapi simpan gagal. |
| `ADMIN_PASSWORD_HASH` | Satu baris `scrypt$...` dari alat hash di bawah. Bukan password mentah. |
| `SESSION_SECRET` | String acak minimal 32 karakter. |
| `GITHUB_REPO` | `pemilik/nama-repo`. Kalau kosong, API memakai `adamhmxx/muammar-faiq-website`. |
| `GITHUB_BRANCH` | Opsional. Default `main`. |

Hash password (minimal 10 karakter):

```bash
node tools/hash-password.js "password-pilihan"
```

Salin hanya satu baris yang diawali `scrypt$`. Jangan ikut menyalin spasi atau baris kosong di ujung.

Secret sesi (Git Bash, WSL, atau macOS/Linux):

```bash
openssl rand -base64 48
```

Di PowerShell:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

### Jalankan

Dari akar repo, sekali pertama:

```bash
vercel link
```

Pilih team dan project yang sudah ada, atau buat project baru. Lalu:

```bash
vercel dev
```

Buka URL yang ditampilkan CLI (biasanya `http://localhost:3000`).

- Situs: `/`
- CMS: `/admin` atau `/admin.html`

Login memakai password yang di-hash ke `ADMIN_PASSWORD_HASH`, bukan isi hash itu sendiri. Sesi berlaku 12 jam. Cookie sesi memakai flag `Secure`; browser menerima cookie itu di `localhost`.

**Save changes** menulis commit ke GitHub (`content.json`, `index.html`, atau file di `assets/`), lalu Vercel production men-deploy ulang dalam kira-kira satu menit. Upload dibatasi sekitar 3 MB per file. Simpan dari `vercel dev` tetap menulis ke branch di `GITHUB_BRANCH`, jadi perubahan masuk ke repo yang sama dengan production.

Kalau environment variable diubah, hentikan `vercel dev` (Ctrl+C) dan jalankan lagi.

## Struktur singkat

| Path | Peran |
|---|---|
| `index.html` | Halaman publik |
| `admin.html` | CMS |
| `content.json` | Konten yang dibaca situs |
| `assets/` | Video, poster, favicon |
| `api/login.js`, `api/logout.js`, `api/gh.js`, `api/_auth.js` | Login dan proxy GitHub |
| `tools/hash-password.js` | Membuat `ADMIN_PASSWORD_HASH` |
| `vercel.json` | `cleanUrls` dan header cache |

## Deploy ke Vercel

1. Import repo di https://vercel.com (**Add New → Project**).
2. Isi environment variable yang sama (scope **Production**) sebelum deploy.
3. Deploy. Situs tampil di `https://<nama-project>.vercel.app`.

Mengubah env var di dashboard butuh **Redeploy** (Deployments → ⋯ → Redeploy) supaya nilai baru dipakai.

Push ke branch yang terhubung juga memicu deploy. Domain dan DNS dijelaskan di `HANDOVER.md`.
