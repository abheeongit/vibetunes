# 🎵 VibeTunes - Premium Music Streaming Platform

A full-stack, real-time music streaming platform built with React, Node.js, and Supabase. Features real music streaming via Jamendo API with a premium, modern UI.

![VibeTunes](https://img.shields.io/badge/VibeTunes-Premium%20Music-d946ef?style=for-the-badge)

## ✨ Features

### 🔐 User Authentication
- User registration and login
- JWT-based authentication
- Protected routes
- Secure session management

### 🎧 Real Music Streaming
- Stream real MP3 audio from Jamendo
- Play, pause, seek controls
- Volume control with mute toggle
- Persistent bottom player
- Next/Previous track navigation
- Shuffle and repeat modes
- Queue management

### 🔍 Music Discovery
- Search tracks, artists, albums
- Browse by genre
- Trending tracks
- New releases
- Genre-based filtering

### 📋 Playlist System
- Create custom playlists
- Add/remove tracks
- Edit playlist details
- Delete playlists
- Track reordering

### 🎭 Mood-Based Playlists
- Enter mood text
- AI-powered mood detection
- Auto-generate playlists
- 25+ mood categories
- Save generated playlists

### 📊 Analytics Dashboard
- Total listening time
- Tracks played count
- Top tracks
- Top artists
- Top genres
- Activity charts

### 🕒 Listening History
- Track play history
- Recently played
- Clear history option
- Play from history

### ❤️ Liked Tracks
- Like/unlike tracks
- Liked tracks collection
- Quick access playlist

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI Library
- **Vite** - Build Tool
- **Tailwind CSS** - Styling
- **Zustand** - State Management
- **React Router v6** - Routing
- **Axios** - HTTP Client
- **Lucide React** - Icons
- **Framer Motion** - Animations
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime
- **Express** - Web Framework
- **PostgreSQL** - Database (Supabase)
- **JWT** - Authentication
- **Bcrypt** - Password Hashing
- **Axios** - Jamendo API calls

### External Services
- **Supabase** - PostgreSQL Database
- **Jamendo API** - Music Streaming

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Jamendo API client ID

### 1. Clone the Repository
```bash
cd vibetunes
```

### 2. Setup Database
Run the SQL schema in your Supabase SQL editor:
```bash
# Located at: backend/config/schema.sql
```

### 3. Configure Backend
```bash
cd backend
npm install
```

Create `.env` file:
```env
DATABASE_URL=your_supabase_connection_string
JWT_SECRET=your_jwt_secret
JAMENDO_CLIENT_ID=your_jamendo_client_id
PORT=5000
```

### 4. Configure Frontend
```bash
cd ..
npm install
```

### 5. Get Jamendo API Key
1. Go to [Jamendo Developer](https://developer.jamendo.com/)
2. Create an application
3. Copy the Client ID
4. Add to backend `.env`

### 6. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 7. Access the App
Open [http://localhost:5173](http://localhost:5173)

## 📁 Project Structure

```
vibetunes/
├── backend/
│   ├── config/
│   │   ├── database.js      # Database connection
│   │   └── schema.sql       # Database schema
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   ├── routes/
│   │   ├── auth.js          # Auth endpoints
│   │   ├── music.js         # Jamendo integration
│   │   ├── playlists.js     # Playlist CRUD
│   │   ├── history.js       # Listening history
│   │   ├── analytics.js     # User analytics
│   │   └── mood.js          # Mood playlist generation
│   ├── server.js            # Express app
│   └── package.json
├── src/
│   ├── components/
│   │   ├── Layout.jsx       # Main layout
│   │   ├── Sidebar.jsx      # Navigation sidebar
│   │   ├── BottomPlayer.jsx # Music player
│   │   ├── AudioPlayer.jsx  # Audio element wrapper
│   │   └── TrackCard.jsx    # Track display card
│   ├── pages/
│   │   ├── Home.jsx         # Dashboard
│   │   ├── Search.jsx       # Music search
│   │   ├── Explore.jsx      # Browse by genre
│   │   ├── Library.jsx      # User playlists
│   │   ├── Playlist.jsx     # Playlist detail
│   │   ├── MoodPlaylist.jsx # Mood generator
│   │   ├── Analytics.jsx    # User stats
│   │   ├── LikedTracks.jsx  # Favorites
│   │   ├── History.jsx      # Listening history
│   │   ├── Login.jsx        # Login page
│   │   └── Register.jsx     # Registration
│   ├── stores/
│   │   ├── authStore.js     # Auth state
│   │   ├── playerStore.js   # Music player state
│   │   └── playlistStore.js # Playlist state
│   ├── services/
│   │   └── api.js           # API client
│   ├── App.jsx              # Root component
│   ├── main.jsx             # Entry point
│   └── index.css            # Tailwind + styles
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## 🎨 UI Features

- **Glass Morphism** design
- **Gradient accents** throughout
- **Smooth animations**
- **Responsive layout**
- **Custom scrollbars**
- **Premium dark theme**
- **Hover effects**
- **Loading skeletons**

## 📝 API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Music
- `GET /api/music/search?query=` - Search tracks
- `GET /api/music/trending` - Trending tracks
- `GET /api/music/genre/:genre` - Tracks by genre
- `GET /api/music/new-releases` - New releases
- `GET /api/music/genres` - Available genres

### Playlists
- `GET /api/playlists` - User playlists
- `POST /api/playlists` - Create playlist
- `GET /api/playlists/:id` - Get playlist
- `PUT /api/playlists/:id` - Update playlist
- `DELETE /api/playlists/:id` - Delete playlist
- `POST /api/playlists/:id/tracks` - Add track
- `DELETE /api/playlists/:id/tracks/:trackId` - Remove track

### History
- `POST /api/history/play` - Record play
- `GET /api/history` - Get history
- `GET /api/history/recent` - Recently played
- `POST /api/history/like` - Like track
- `DELETE /api/history/like/:trackId` - Unlike track
- `GET /api/history/liked` - Liked tracks

### Analytics
- `GET /api/analytics` - Overview stats
- `GET /api/analytics/top-tracks` - Top tracks
- `GET /api/analytics/top-artists` - Top artists
- `GET /api/analytics/top-genres` - Top genres
- `GET /api/analytics/activity` - Daily activity

### Mood
- `POST /api/mood/generate` - Generate mood playlist
- `GET /api/mood/moods` - Available moods

## 🔒 Security

- Password hashing with bcrypt
- JWT token authentication
- Protected API routes
- SQL injection prevention
- CORS configuration

## 📄 License

This project uses the Jamendo API for music streaming. All music is licensed under Creative Commons licenses.

---

Built with ❤️ using React, Node.js, and Supabase
