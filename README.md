# 💚 VitaAI — AI Health Tracker

> A production-ready, full-stack AI-powered health tracker with premium UI, real-time analytics, and intelligent fitness recommendations.

---

## 🚀 Tech Stack

| Layer       | Tech                                            |
|-------------|--------------------------------------------------|
| Frontend    | React 18 + Vite + Tailwind CSS + Framer Motion  |
| Backend     | Node.js + Express.js                            |
| Database    | MongoDB + Mongoose                              |
| Auth        | JWT (access + refresh token rotation)           |
| Charts      | Recharts + react-circular-progressbar           |
| Deployment  | Docker + Docker Compose + GitHub Actions CI/CD  |

---

## 📁 Project Structure

```
health-tracker/
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx      # Sidebar + topbar shell
│   │   ├── context/
│   │   │   ├── AuthContext.jsx # Global auth state
│   │   │   └── ThemeContext.jsx# Dark/Light/System mode
│   │   ├── pages/
│   │   │   ├── Login.jsx       # Auth with branding panel
│   │   │   ├── Register.jsx    # Sign up with strength meter
│   │   │   ├── Dashboard.jsx   # Health metrics overview
│   │   │   ├── LogHealth.jsx   # Daily data entry form
│   │   │   ├── Analytics.jsx   # Interactive charts
│   │   │   ├── Profile.jsx     # Photo upload + settings
│   │   │   ├── Goals.jsx       # Goal tracking + progress
│   │   │   ├── Workout.jsx     # Session logging + AI plan
│   │   │   ├── Diet.jsx        # AI nutrition recommendations
│   │   │   ├── AIInsights.jsx  # Personalized health analysis
│   │   │   └── BMIPage.jsx     # BMI calculator + gauge
│   │   └── utils/api.js        # Axios client w/ auto-refresh
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── nginx.conf              # Production nginx config
│   └── Dockerfile              # Multi-stage build
│
├── server/                     # Express backend
│   ├── models/
│   │   ├── User.js             # Profile, goals, gamification
│   │   ├── HealthData.js       # Daily metrics schema
│   │   ├── Goal.js             # Goals + progress history
│   │   └── Workout.js          # Sessions + exercises
│   ├── controllers/
│   │   ├── authController.js   # Register/login/refresh/reset
│   │   ├── healthController.js # CRUD + analytics aggregation
│   │   ├── goalController.js   # Goals CRUD + progress updates
│   │   ├── workoutController.js# Workout CRUD + stats
│   │   ├── userController.js   # Profile + avatar upload
│   │   └── aiController.js     # AI engine: insights + plans
│   ├── middleware/
│   │   ├── auth.js             # JWT protect + token generation
│   │   └── validation.js       # express-validator chains
│   ├── routes/                 # Route definitions
│   ├── server.js               # Entry point + graceful shutdown
│   └── Dockerfile
│
├── docker-compose.yml          # Full stack orchestration
├── .github/workflows/ci-cd.yml # Test → Build → Deploy pipeline
└── .gitignore
```

---

## ✨ Features

### 🔐 Authentication
- Secure JWT access + refresh token rotation
- Bcrypt password hashing (12 salt rounds)
- Rate limiting on auth routes (10 req/15min)
- Password reset flow via email token
- Auto-logout on token expiry with seamless refresh

### 📊 Dashboard
- Real-time health score (0–100) with circular gauge
- Animated metric cards: Steps, Calories, Water, Sleep, Heart Rate, Active Minutes
- BMI with color-coded status
- Weekly summary & streak tracking
- AI quick-tip previews

### 🧠 AI Engine
- Intelligent rule-based analysis across all health metrics
- BMI, steps, hydration, sleep, HR, workout frequency analysis
- Severity-tiered warnings (high/medium/low)
- Achievement detection
- Personalized workout plans (5 goals × 7 days)
- Personalized diet plans with macros + meal suggestions
- Easily swap with OpenAI/Anthropic API

### 📈 Analytics
- Area, Bar, Line, Radar charts powered by Recharts
- 7/14/30/90-day time windows
- Steps, Calories, Water, Sleep, Weight, Heart Rate trends
- Health radar map (overall wellness visualization)

### 🎯 Goals
- Create/track daily, weekly, monthly goals
- 7 categories: fitness, nutrition, sleep, mental, weight, hydration, custom
- Progress rings (circular progress bars)
- Auto-complete detection + achievement toasts
- Progress history snapshots

### 💪 Workout
- Log sessions with exercises, sets, reps, weight
- Type-coded cards: strength, cardio, HIIT, yoga, etc.
- AI workout plan for your fitness goal
- Workout stats (calories, duration, frequency)

### 🥗 Diet
- Calorie targets based on body weight
- Macro distribution bar chart
- Meal-by-meal plan with food suggestions
- Evidence-based nutrition tips

### ⚖️ BMI Calculator
- Imperial/metric unit toggle
- Interactive SVG gauge needle
- Ideal weight range calculation
- Health risk categorization

### 👤 Profile
- Drag-and-drop avatar upload
- Physical stats (height, weight, DOB, blood type)
- Activity level + fitness goal selection
- Daily goal sliders (steps, calories, water, sleep)
- Dark/Light/System theme switcher

---

## 🛠 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Docker + Docker Compose (for containerized setup)

### Local Development

```bash
# 1. Clone and enter the project
cd health-tracker

# 2. Backend setup
cd server
cp .env.example .env
# Edit .env with your values
npm install
npm run dev     # Starts on :5000

# 3. Frontend setup (new terminal)
cd client
npm install
npm run dev     # Starts on :5173
```

### Docker (Recommended)

```bash
# Production build
docker compose up --build

# With Mongo Express dev UI
docker compose --profile dev up --build
```

App will be available at:
- Frontend: http://localhost
- API:       http://localhost:5000
- Mongo UI:  http://localhost:8081 (dev profile)

---

## 🔌 API Reference

| Method | Endpoint                  | Description                    | Auth |
|--------|---------------------------|--------------------------------|------|
| POST   | /api/auth/register        | Create account                 | ❌   |
| POST   | /api/auth/login           | Login, receive tokens          | ❌   |
| POST   | /api/auth/refresh         | Rotate access token            | ❌   |
| POST   | /api/auth/logout          | Invalidate refresh token       | ✅   |
| GET    | /api/health/today         | Today's metrics                | ✅   |
| POST   | /api/health               | Log health data                | ✅   |
| GET    | /api/health/analytics     | Aggregated analytics           | ✅   |
| GET    | /api/goals                | List goals                     | ✅   |
| POST   | /api/goals                | Create goal                    | ✅   |
| PATCH  | /api/goals/:id/progress   | Update goal progress           | ✅   |
| GET    | /api/workout              | List workouts                  | ✅   |
| GET    | /api/ai/suggestions       | AI health insights             | ✅   |
| GET    | /api/ai/bmi?weight=&height=| BMI analysis                 | ✅   |
| GET    | /api/ai/workout-plan      | Personalized workout plan      | ✅   |
| GET    | /api/ai/diet-plan         | Personalized diet plan         | ✅   |
| POST   | /api/user/avatar          | Upload profile photo           | ✅   |

---

## 🐳 CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/ci-cd.yml`):

1. **Test** — Jest unit tests + MongoDB service container
2. **Lint/Build** — Vite production build check
3. **Build & Push** — Multi-stage Docker images → GHCR
4. **Deploy** — SSH deploy to production server

Required GitHub Secrets:
```
JWT_SECRET           — Production JWT secret
MONGO_ROOT_PASS      — MongoDB root password
DEPLOY_HOST          — Production server IP
DEPLOY_USER          — SSH user
DEPLOY_SSH_KEY       — Private SSH key
```

---

## 🔒 Security

- Helmet.js security headers
- Global rate limiting (200 req/15min)
- Strict auth rate limiting (10 req/15min)
- Input validation with express-validator
- JWT refresh token rotation
- Password hashing with bcrypt (12 rounds)
- Non-root Docker user
- CORS restricted to client origin
- MongoDB sanitization via Mongoose validators

---

## 📱 UI Highlights

- **Hall-of-fame animations** via Framer Motion (fade, slide, spring)
- **Glass morphism** cards with backdrop-blur
- **Gradient backgrounds** with glow effects
- **Dark/Light/System** theme with localStorage persistence
- **Mobile-first** responsive design (sm/md/lg breakpoints)
- **Circular progress bars** for goals and BMI
- **Animated counters** for metric values
- **SVG gauge** for BMI visualization
- **Page transitions** with route-keyed animations

---

## 🗺 Roadmap

- [ ] Push notifications (Web Push API)
- [ ] Wearable sync (Fitbit / Apple Health API)
- [ ] OpenAI GPT-4 integration for conversational health coach
- [ ] Social features (leaderboard, challenges)
- [ ] PDF health report export
- [ ] Nutrition barcode scanner

---

*Built with ❤️ · VitaAI 2024*
