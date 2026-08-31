# 🔥 Project SAFE — Disaster Preparedness Simulator

An immersive 3D web application that teaches disaster preparedness through realistic simulations. Built for the **3D Website Hackathon** — solving a real-world problem with cinematic visuals.

> *"You have 60 seconds to survive."*

---

## 🎮 What Is It?

Project SAFE drops you into a burning apartment and challenges you to make the right decisions to survive. Every wrong choice is a lesson — you're educated after every decision with real fire safety guidance. The experience is cinematic, interactive, and actually useful.

### Supported Disasters

| Scenario | Difficulty | Duration | Key Lessons |
|----------|-----------|----------|-------------|
| 🔥 Apartment Fire | Medium | 60s | Check doors, stay low, know your exits |
| 🌍 Earthquake | Hard | 90s | Drop/Cover/Hold On, avoid windows, check gas |
| 🌊 Flash Flood | Medium | 75s | No electricity in water, higher ground, avoid elevators |
| ☠️ Gas Leak | Hard | 45s | No flames, ventilate, evacuate immediately |

---

## 🖥️ Tech Stack

**Frontend**
- React + Vite
- React Three Fiber + Three.js + Drei
- @react-three/postprocessing (bloom, chromatic aberration, vignette)
- Zustand (state management)
- TailwindCSS
- React Router
- Framer Motion
- GSAP

**Backend**
- Node.js + Express
- In-memory data store (works without MongoDB)
- JWT Authentication
- REST API

---

## 📁 Project Structure

```
project-safe/
├── client/                          # Frontend
│   ├── src/
│   │   ├── pages/                   # Route pages
│   │   │   ├── LandingPage.jsx      # Cinematic intro
│   │   │   ├── ScenarioSelect.jsx   # Disaster chooser
│   │   │   ├── GamePage.jsx         # Main 3D game
│   │   │   ├── EndingPage.jsx       # Survival report
│   │   │   ├── LoginPage.jsx        # Auth — login
│   │   │   ├── RegisterPage.jsx     # Auth — register
│   │   │   ├── AdminPage.jsx        # Analytics dashboard
│   │   │   └── LeaderboardPage.jsx  # Global rankings
│   │   ├── components/
│   │   │   ├── scenes/              # 3D scene components
│   │   │   │   ├── ApartmentScene   # 5-room apartment
│   │   │   │   ├── FireEffect       # Particle fire
│   │   │   │   ├── SmokeEffect      # Volumetric smoke
│   │   │   │   ├── FogEffect        # Atmospheric fog
│   │   │   │   ├── VisualEffects    # Sparks, ash, dust
│   │   │   │   ├── PostEffects      # Bloom, shake, aberration
│   │   │   │   ├── SmokeParticles   # Landing page particles
│   │   │   │   ├── AudioManager     # Procedural audio
│   │   │   │   └── GameLogic        # Interactions & decisions
│   │   │   └── ui/                  # HUD & overlays
│   │   │       ├── HUD              # Timer, health, score
│   │   │       ├── Minimap          # Canvas-rendered minimap
│   │   │       ├── DecisionModal    # Choice popups
│   │   │       ├── EducationOverlay # Safety lessons
│   │   │       ├── PauseMenu        # Resume/Restart/Settings
│   │   │       ├── Crosshair        # Pointer indicator
│   │   │       ├── SubtitleBar      # Accessibility subtitles
│   │   │       ├── LoadingScreen    # Landing loader
│   │   │       └── GameLoadingScreen# Scene loader
│   │   ├── store/
│   │   │   ├── gameStore.js         # Zustand game state
│   │   │   └── authStore.js         # Zustand auth state
│   │   ├── hooks/
│   │   │   ├── useAudio.js          # Audio controls
│   │   │   └── useGameLoop.js       # Frame loop
│   │   └── utils/
│   │       ├── constants.js         # Decisions, interactables
│   │       ├── helpers.js           # Utility functions
│   │       └── audioEngine.js       # Web Audio API engine
│   └── index.html
│
├── server/                          # Backend
│   ├── index.js                     # Express + Socket.IO
│   ├── database/store.js            # In-memory data store
│   ├── routes/
│   │   ├── auth.js                  # Register, login, profile
│   │   ├── scores.js                # Score submission
│   │   ├── leaderboard.js           # Rankings
│   │   └── admin.js                 # Analytics
│   ├── models/                      # Data models (MongoDB-ready)
│   └── middleware/auth.js           # JWT verification
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repo
git clone https://github.com/your-repo/project-safe.git
cd project-safe

# Install frontend dependencies
cd client && npm install

# Install backend dependencies
cd ../server && npm install
```

### Running

```bash
# Terminal 1 — Backend (port 5001)
cd server && node index.js

# Terminal 2 — Frontend (port 5173)
cd client && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| **WASD** | Move |
| **Mouse** | Look around |
| **Shift** | Run |
| **C** | Crouch (slows smoke damage) |
| **E** | Interact with objects |
| **F** | Use fire extinguisher |
| **Space** | Jump |
| **Esc** | Pause menu |

---

## 🎯 Game Flow

```
Landing Page (cinematic intro with smoke particles)
    ↓
Scenario Selection (choose a disaster)
    ↓
3D Apartment (first-person, click to lock mouse)
    ↓
Events trigger (fire, shaking, water, gas)
    ↓
Decision Points (E to interact → choose wisely)
    ↓
Education after every decision (real safety tips)
    ↓
Survival Report (score, time, decisions, achievements)
```

### Decision Tree (Fire Scenario)

```
Touch the door → Is it hot?
  ├─ Yes → Use peephole → Stay low → Keep moving → Extinguisher → Stairs = ✅ SURVIVED
  └─ No  → Open door → Check hallway → Use stairs = ✅ SURVIVED

Wrong choices lead to flashover, backdraft, smoke inhalation = 💀 GAME OVER
```

---

## 🔧 Features

### Visual Effects
- Dynamic fire with particle embers and sparks
- Volumetric smoke that spreads realistically
- Bloom, chromatic aberration, vignette (post-processing)
- Screen shake on impacts
- Flickering emergency lights
- Ash and dust particles

### Audio (Procedural — No Files Needed)
- Fire crackling (brown noise + bandpass)
- Smoke alarm (oscillator beep pattern)
- Heartbeat (low-freq sine double-pulse)
- Ambient wind, footsteps, explosions
- Scenario-specific sounds (earthquake rumble, water, gas hiss)

### Health System
- Smoke inhalation damage (reduced while crouching)
- Fire proximity damage
- Oxygen depletion
- Explosion instant kill

### Scoring
- Correct decision: +100
- Wrong decision: -50
- Speed bonus for fast escapes
- Perfect run achievement

### Auth & Leaderboard
- JWT authentication (register/login/skip)
- Score submission to server
- Global leaderboard with scenario filtering
- Admin analytics dashboard

### Accessibility
- Subtitles for all events
- Volume controls
- Difficulty levels (Normal/Hard/Nightmare)
- Graceful mobile degradation

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/profile` | Get user profile | Yes |
| POST | `/api/scores` | Submit game score | Yes |
| GET | `/api/leaderboard` | Global rankings | No |
| GET | `/api/admin/stats` | Analytics dashboard | No |

---

## 🎨 Design Philosophy

> **Apple meets Unreal Engine.**

- Dark cinematic atmosphere throughout
- Smooth camera animations — no page reloads
- Natural transitions between every state
- Premium UI — no default HTML elements visible
- 60fps target with lazy loading and optimized rendering

---

## 📊 How It Works Educationally

Every wrong decision triggers a **lesson** with:

1. **What happened** — the consequence (e.g., "The door was hot — opening it caused a backdraft")
2. **Why it happened** — the physics (e.g., "Superheated gases ignited when oxygen rushed in")
3. **Correct advice** — real safety guidance from fire authorities

This isn't a quiz — it's experiential learning through consequence.

---

## 🛠️ Development

### Build for Production

```bash
cd client && npm run build
```

### Environment Variables

**Server** (`server/.env`):
```
PORT=5001
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_secret_key
NODE_ENV=development
```

---

## 📜 License

MIT

---

*Built with 🔥 for the 3D Website Hackathon — Because knowing how to survive shouldn't depend on luck.*
