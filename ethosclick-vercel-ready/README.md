# EthOSClick Game

EthOSClick adalah game clicker/idle modern yang dibangun dengan React dan Express. Game ini menampilkan mekanisme incremental di mana pemain mengklik untuk mendapatkan koin, membeli upgrade untuk income pasif, membuka achievement, dan progres melalui level.

## Teknologi

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript
- **Storage**: In-memory storage (tidak perlu database)
- **Build Tool**: Vite
- **UI Components**: shadcn/ui

## Cara Menjalankan

### 1. Install Dependencies
```bash
npm install
```

### 2. Development Mode
```bash
npm run dev
```
Game akan berjalan di `http://localhost:5000`

### 3. Production Build
```bash
npm run build
```

## Deployment ke GitHub

### Option 1: Upload ke GitHub Repository
1. Buat repository baru di GitHub
2. Upload semua file dari `ethosclick-source.tar.gz`
3. Jalankan `npm install` dan `npm run build`

### Option 2: Deploy ke Platform Cloud
- **Vercel**: Connect GitHub repo, auto-deploy
- **Railway**: Perfect untuk Node.js apps
- **Render**: Free tier tersedia
- **Netlify**: Bagus untuk static sites

### Option 3: GitHub Pages (Frontend Only)
1. Extract `ethosclick-build.tar.gz`
2. Upload isi folder `dist/public` ke GitHub repository
3. Enable GitHub Pages di repository settings

## File Structure

```
client/          # React frontend
  src/
    components/  # UI components
    pages/       # Route pages
    hooks/       # Custom hooks
    lib/         # Utilities
server/          # Express backend
  routes.ts      # API routes
  storage.ts     # In-memory storage
shared/          # Shared types and schemas
```

## Game Features

- **Click System**: Manual clicking dengan upgrade multipliers
- **Auto-Clickers**: Passive income generators
- **Level System**: Score-based progression
- **Achievements**: Milestone rewards
- **Audio**: Immersive game sounds
- **Responsive**: Mobile-friendly design

## Environment Variables

Tidak ada environment variables yang dibutuhkan untuk development. Game menggunakan in-memory storage dan semua assets sudah included.

## Tips Deployment

1. **Full-stack apps**: Gunakan Railway atau Render
2. **Static hosting**: GitHub Pages cukup untuk game ini
3. **Custom domain**: Bisa diatur di platform deployment

## Support

Game state disimpan di browser localStorage, jadi progress tidak akan hilang saat refresh halaman.