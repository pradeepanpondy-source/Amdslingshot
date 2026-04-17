# 🛒 ShopSphere

> A production-grade, full-stack e-commerce platform built with **React + TypeScript** and **Firebase (Google Cloud)**.

![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Firebase](https://img.shields.io/badge/Firebase-Google%20Cloud-orange?logo=firebase)
![Cloud Run](https://img.shields.io/badge/Deployed%20on-Cloud%20Run-4285F4?logo=googlecloud)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📋 Problem Statement

Modern retail demands a digital presence that is fast, secure, and accessible. ShopSphere provides a complete, deployable e-commerce solution with role-based access, real-time data sync, and a clean, distraction-free UI — without the overhead of a custom backend.

---

## ✨ Features

### Customer
- 🔐 **Auth** — Email/password + Google Sign-In (Firebase Auth)
- 🛍️ **Product browsing** — search, category filter, price range, pagination
- 📦 **Product detail** — stock status, quantity picker, add-to-cart
- 🛒 **Cart** — add, update quantity, remove, clear; synced to Firestore
- ✅ **Checkout** — shipping address form with Zod validation → real order saved
- 📋 **Order history** — status tracking with colour-coded badges

### Admin
- 📊 **Dashboard** — total products, orders, revenue, pending count
- ➕ **Product management** — add/edit/delete with image upload (Firebase Storage)
- 📦 **Order management** — inline status updates (pending → confirmed → shipped → delivered)

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS v3 |
| Auth | Firebase Authentication (Google OAuth + Email) |
| Database | Cloud Firestore |
| Storage | Firebase Storage |
| State | Zustand |
| Validation | Zod + react-hook-form |
| Testing | Vitest + Testing Library |
| Deployment | Docker → Google Cloud Run |
| CI/CD | GitHub Actions → GCR → Cloud Run |

---

## 🏗️ Architecture

```
src/
├── api/           # Structured Firebase API calls (one file per domain)
├── components/    # UI primitives, layout, product, cart, checkout
├── context/       # AuthContext (Firebase) + CartContext (Zustand)
├── lib/           # Firebase singleton, Zod validators, utilities
├── pages/         # Route-level page components (lazy loaded)
└── types/         # Shared TypeScript interfaces
```

**Security layers:**
1. Zod validation on all inputs before any DB call
2. Firebase Auth JWT on every Firestore write
3. Firestore Security Rules enforce row-level access
4. Role stored in Firestore profile (`role: "admin" | "user"`)
5. Frontend route guards (RequireAuth, RequireAdmin)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Firebase project (Google Cloud project `kinetic-mile-493609-n7`)

### 1. Clone & Install
```bash
git clone https://github.com/your-org/shopsphere.git
cd shopsphere
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
# Fill in your Firebase Web App config values
```

### 3. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com) → select project `kinetic-mile-493609-n7`
2. **Authentication** → Sign-in method → Enable **Email/Password** and **Google**
3. **Firestore** → Create database → Start in **test mode** → then deploy rules:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules,firestore:indexes
   ```
4. **Storage** → Get started → Enable
5. **Web App** → Project Settings → Add Web App → copy `firebaseConfig` to `.env`

### 4. Set Admin Role
After registering your admin account, update their Firestore document:
```
users/{uid} → role: "admin"
```

### 5. Run Development Server
```bash
npm run dev
```

---

## 🧪 Tests

```bash
npm run test            # Run all tests
npm run test:coverage   # With coverage report
```

**Test coverage:**
- `tests/cart.test.ts` — 10 tests (add, duplicate, multi-item, totals, clear)
- `tests/auth.test.ts` — 12 tests (login/register/address/product Zod schemas)
- `tests/orders.test.ts` — 8 tests (price formatting, sanitation, totals)

---

## ☁️ Google Cloud Deployment (Cloud Run)

### Prerequisites
- Google Cloud CLI: `gcloud auth login`
- Enable APIs: Cloud Run, Container Registry

### Manual Deploy
```bash
# Build & push
docker build -t gcr.io/kinetic-mile-493609-n7/shopsphere .
docker push gcr.io/kinetic-mile-493609-n7/shopsphere

# Deploy
gcloud run deploy shopsphere \
  --image gcr.io/kinetic-mile-493609-n7/shopsphere \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --project kinetic-mile-493609-n7
```

### CI/CD (GitHub Actions)
Add these secrets to your GitHub repo → Settings → Secrets:

| Secret | Value |
|---|---|
| `GCP_SA_KEY` | Service account JSON with Cloud Run & GCR permissions |
| `VITE_FIREBASE_API_KEY` | From Firebase Console |
| `VITE_FIREBASE_AUTH_DOMAIN` | `kinetic-mile-493609-n7.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `kinetic-mile-493609-n7` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `kinetic-mile-493609-n7.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `768011878782` |
| `VITE_FIREBASE_APP_ID` | From Firebase Console |

Push to `main` → GitHub Actions auto-deploys. ✅

---

## 🔐 Security

| Concern | Solution |
|---|---|
| XSS | React escaping + `sanitize()` utility for raw strings |
| Injection | Firestore SDK (no raw queries) |
| Auth bypass | Firestore Security Rules enforce user/admin access |
| Key exposure | All config via `VITE_*` env vars only |
| Admin access | Dual check: frontend route guard + Firestore `isAdmin()` |
| CORS | Managed by Firebase/GCP |

---

## 📦 Repo Size Optimization

| Practice | Result |
|---|---|
| `.gitignore` excludes `node_modules/`, `dist/` | ~95% size reduction |
| Vite code splitting (Firebase chunk) | Fast initial load |
| No media files committed | Images served from Firebase Storage |
| Minimal dependencies | 6 prod deps (firebase, zustand, zod, react-router, clsx, @tanstack/react-query) |

---

## 📸 Screenshots

> _(Add screenshots after deployment — replace below paths)_

| Page | Preview |
|---|---|
| Home | `screenshots/home.png` |
| Products | `screenshots/products.png` |
| Cart | `screenshots/cart.png` |
| Checkout | `screenshots/checkout.png` |
| Admin | `screenshots/admin.png` |

---

## 📄 License

MIT © 2024 ShopSphere
