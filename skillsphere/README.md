# SkillSphere — Intelligent Hyperlocal Freelance Ecosystem

> A production-ready, full-stack freelance platform combining the best of Upwork, Fiverr, and LinkedIn with AI-powered matching and hyperlocal discovery.

[![CI/CD](https://github.com/yourusername/skillsphere/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/yourusername/skillsphere/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-violet.svg)](LICENSE)

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion, Zustand, React Router v7 |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas + Mongoose |
| **Auth** | JWT (Access + Refresh), Google OAuth 2.0, Email Verification |
| **Realtime** | Socket.IO |
| **Payments** | Razorpay (Milestone-based Escrow Simulation) |
| **Cloud Storage** | Cloudinary |
| **Deployment** | Vercel (Frontend) + Render (Backend) + MongoDB Atlas |
| **CI/CD** | GitHub Actions |
| **Containerization** | Docker + Docker Compose |

---

## 📁 Project Structure

```
skillsphere/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, Cloudinary, Passport
│   │   ├── controllers/     # Business logic handlers
│   │   ├── middleware/      # Auth, Error, Validation
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   ├── socket/          # Socket.IO event handlers
│   │   └── utils/           # Logger, Email, Tokens, API helpers
│   ├── tests/               # Jest + Supertest
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios API layer
│   │   ├── components/
│   │   │   ├── ui/          # Base UI (Button, Card, Badge…)
│   │   │   ├── common/      # Navbar, Sidebar, Footer, Cards
│   │   │   ├── gigs/        # Gig-specific components
│   │   │   └── jobs/        # Job-specific components
│   │   ├── hooks/           # useSocket, useTheme, useToast
│   │   ├── pages/           # Route-level pages
│   │   │   ├── auth/        # Login, Signup
│   │   │   └── dashboard/   # Freelancer, Client, Admin
│   │   ├── store/           # Zustand stores
│   │   └── utils/           # helpers, constants
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── .github/workflows/       # CI/CD pipeline
├── docker-compose.yml
└── README.md
```

---

## 🌟 Features

### Authentication
- ✅ JWT Access + Refresh Token rotation
- ✅ Google OAuth 2.0
- ✅ Email verification with secure crypto tokens
- ✅ Forgot/Reset password
- ✅ Role-based access control (Freelancer / Client / Admin)
- ✅ Refresh token reuse detection

### Freelancer
- ✅ Profile with skills, experience, education, portfolio
- ✅ Gig creation with multi-tier packages (Basic / Standard / Premium)
- ✅ Proposal submission with cover letter and milestones
- ✅ Project workspace with milestone tracking
- ✅ Earnings dashboard
- ✅ AI job recommendations

### Client
- ✅ Job posting with budget, skills, and location preferences
- ✅ Proposal management (accept / reject)
- ✅ Milestone-based payment release
- ✅ Project progress tracking
- ✅ AI freelancer matching with match score

### AI Matching Engine
- ✅ Skills match (40%)
- ✅ Budget compatibility (25%)
- ✅ Rating score (20%)
- ✅ Location proximity (15%)
- ✅ 0-100 match score display

### Hyperlocal Discovery
- ✅ MongoDB 2dsphere geospatial index
- ✅ Filter by city, state, country, pincode
- ✅ Nearby freelancer search by coordinates + radius

### Realtime
- ✅ Socket.IO one-to-one chat
- ✅ Typing indicators
- ✅ Online/offline status
- ✅ Read receipts
- ✅ In-app notification push

### Payments (Razorpay)
- ✅ Milestone-based order creation
- ✅ Signature verification
- ✅ Escrow simulation (funds locked until approval)
- ✅ 10% platform fee deduction
- ✅ Transaction history
- ✅ Freelancer earnings update on payment

### Admin Panel
- ✅ Platform analytics dashboard
- ✅ User management (ban/unban/role change)
- ✅ Report handling
- ✅ Freelancer verification
- ✅ Transaction monitoring
- ✅ User growth chart (Recharts)

### Security
- ✅ Helmet (HTTP headers)
- ✅ Rate limiting (200 req/15min global, 10 auth/15min)
- ✅ MongoDB injection sanitization
- ✅ JWT signature verification
- ✅ Password bcrypt hashing (salt rounds 12)
- ✅ httpOnly Secure SameSite cookies
- ✅ CORS whitelist
- ✅ express-validator input validation

---

## ⚡ Quick Start

### Prerequisites
- Node.js 20+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- Razorpay account
- Google Cloud Console project

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/skillsphere.git
cd skillsphere

# Backend
cd backend && npm install
cp .env.example .env  # fill in your values

# Frontend
cd ../frontend && npm install
cp .env.example .env
```

### 2. Configure Environment Variables

**Backend `.env`:**
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://...
JWT_ACCESS_SECRET=...  (min 32 chars)
JWT_REFRESH_SECRET=... (min 32 chars)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your_app_password
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
COOKIE_SECRET=...
```

**Frontend `.env`:**
```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Open http://localhost:5173

### 4. Run with Docker

```bash
docker compose up --build
```

---

## 🧪 Testing

```bash
cd backend
npm test
npm test -- --coverage
```

Tests cover:
- Auth flow (signup, login, token refresh, logout)
- Job CRUD operations
- Proposal submission
- Error handling edge cases

---

## 🚀 Deployment

### MongoDB Atlas
1. Create cluster at https://cloud.mongodb.com
2. Create database user
3. Whitelist IP (0.0.0.0/0 for Render)
4. Copy connection string to `MONGODB_URI`

### Cloudinary
1. Sign up at https://cloudinary.com
2. Copy Cloud Name, API Key, API Secret from dashboard

### Razorpay
1. Sign up at https://razorpay.com
2. Go to Settings → API Keys → Generate Key
3. Copy Key ID and Secret

### Google OAuth
1. Go to https://console.cloud.google.com
2. Create project → Enable Google OAuth API
3. Create OAuth 2.0 credentials
4. Add authorized redirect URIs:
   - `https://your-backend.onrender.com/api/auth/google/callback`

### Backend → Render
1. Push code to GitHub
2. Go to https://render.com → New → Web Service
3. Connect repo, set root directory to `backend`
4. Build command: `npm install`
5. Start command: `node src/server.js`
6. Add all environment variables from `.env`
7. Copy deploy hook URL to GitHub secrets as `RENDER_DEPLOY_HOOK_URL`

### Frontend → Vercel
1. Go to https://vercel.com → New Project
2. Import GitHub repo, set root to `frontend`
3. Framework preset: Vite
4. Add env variables:
   - `VITE_API_URL=https://your-backend.onrender.com/api`
   - `VITE_SOCKET_URL=https://your-backend.onrender.com`
5. Deploy!

### GitHub Actions Secrets Required
```
RENDER_DEPLOY_HOOK_URL
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
VITE_API_URL
VITE_SOCKET_URL
```

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/logout` | Logout, clears cookie |
| POST | `/api/auth/refresh` | Refresh access token |
| GET  | `/api/auth/me` | Get current user |
| POST | `/api/auth/verify-email` | Verify email token |
| POST | `/api/auth/forgot-password` | Send reset email |
| POST | `/api/auth/reset-password` | Reset with token |
| GET  | `/api/auth/google` | Google OAuth redirect |

### Jobs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/jobs` | — | List all open jobs |
| POST | `/api/jobs` | Client | Post a new job |
| GET | `/api/jobs/:id` | — | Job details |
| PUT | `/api/jobs/:id` | Client | Update job |
| DELETE | `/api/jobs/:id` | Client | Close job |
| GET | `/api/jobs/:id/proposals` | Client | View proposals |

### Freelancers
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/freelancers` | — | Browse freelancers |
| GET | `/api/freelancers/:userId` | — | Profile |
| PUT | `/api/freelancers/profile` | Freelancer | Update profile |
| POST | `/api/freelancers/portfolio` | Freelancer | Add portfolio item |

### AI
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/ai/match-freelancers/:jobId` | Any | Best freelancers for job |
| GET | `/api/ai/recommended-jobs` | Freelancer | Jobs matching profile |
| GET | `/api/ai/nearby-freelancers` | — | Geo-based search |

### Payments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/payments/create-order` | Client | Create Razorpay order |
| POST | `/api/payments/verify` | Client | Verify & process payment |
| GET | `/api/payments/transactions` | Any | Transaction history |

---

## 🔐 Security Architecture

```
Request → Rate Limiter → Helmet → CORS → Auth Middleware → Route → Controller
                                              ↓
                                    verifyAccessToken()
                                    User.findById()
                                    role check (authorize())
```

Refresh token rotation:
- On login: generate access (15m) + refresh (7d)
- Refresh token hashed + stored in array (last 5)
- On refresh: verify, rotate both tokens, invalidate old
- On logout: remove refresh hash from DB

---

## 📊 Database Schema Overview

```
Users ──────────────────────────────────────┐
  └── FreelancerProfile (1:1)               │
  └── Gigs (1:many)                         │
  └── Jobs (1:many as client)               │
  └── Proposals (1:many as freelancer)      │
  └── Projects (1:many as client/freelancer)│
        └── Milestones (embedded)           │
  └── Messages/Conversations                │
  └── Reviews                               │
  └── Notifications                         │
  └── Transactions                          │
  └── Reports                               │
```

Indexes:
- Users: `email (unique)`, `role`, `location.coordinates (2dsphere)`
- Gigs: `text (title+description+tags)`, `category`, `averageRating`
- Jobs: `text (title+description+skills)`, `status`, `budget`
- Proposals: `(job, freelancer) unique compound`
- Messages: `(conversation, createdAt)`

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) file.

---

Built with ❤️ by the SkillSphere Team
