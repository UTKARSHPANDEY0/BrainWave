<p align="center">
  <h1 align="center">✨ FashCo — AI Fashion Stylist</h1>
  <p align="center">
    <strong>Your personal AI-powered fashion consultant, built with React + FastAPI + Gemini AI</strong>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi" />
  <img src="https://img.shields.io/badge/Gemini_AI-Powered-4285F4?style=for-the-badge&logo=google" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite" />
</p>

---

## 🎯 What is FashCo?

FashCo is a full-stack AI fashion stylist web application that provides real-time, personalized fashion advice. Upload outfit photos for instant analysis, get styling recommendations, and have natural conversations about fashion — all powered by Google's Gemini AI.

## ⚡ Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **AI Chat** | Natural conversation with an AI fashion expert powered by Gemini |
| 📸 **Image Analysis** | Upload outfit photos for instant style feedback and suggestions |
| 👤 **Guest Mode** | Use the app without creating an account — no signup required |
| 🔐 **User Accounts** | Register & login to save your chat history across sessions |
| 👻 **Incognito Mode** | Chat privately without saving history (logged-in users only) |
| 🌙 **Dark/Light Theme** | Beautiful UI with smooth theme transitions |
| 📱 **Responsive Design** | Works seamlessly on desktop and mobile devices |

## 🏗️ Architecture

```
HACKATHON/
├── backend/                  # FastAPI Server
│   ├── main.py              # API routes & app entry point
│   ├── database.py          # SQLite connection & session management
│   ├── models.py            # SQLAlchemy database models
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── auth.py              # JWT authentication (with optional guest access)
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variable template
├── frontend/                 # React + Vite App
│   └── src/
│       ├── components/      # Reusable UI components (Logo, ThemeToggle)
│       ├── pages/           # Page components (ChatDashboard, Home, Login, Signup)
│       ├── context/         # React Context (AuthContext)
│       └── services/        # API service layer (centralized fetch calls)
├── start_app.bat            # One-click launcher (Windows)
└── .gitignore
```

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **Gemini API Key** — Get one free at [aistudio.google.com](https://aistudio.google.com)

### 1. Clone & Setup Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### 2. Setup Frontend
```bash
cd frontend
npm install
```

### 3. Run the App

**Option A — One-click (Windows):**
```bash
start_app.bat
```

**Option B — Manual:**
```bash
# Terminal 1: Backend
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000

# Terminal 2: Frontend
cd frontend
npm run dev
```

### 4. Open in Browser
Navigate to **http://localhost:5173** 🎉

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Framer Motion, Tailwind CSS, Lucide Icons |
| **Backend** | FastAPI, Uvicorn, SQLAlchemy, Pydantic |
| **AI** | Google Gemini AI (generative language model) |
| **Database** | SQLite (auto-created on first run) |
| **Auth** | JWT (JSON Web Tokens) with bcrypt password hashing |

## 🔒 Security

- Passwords are hashed with **bcrypt** (never stored in plain text)
- Authentication via **JWT tokens** with configurable expiry
- API keys stored in `.env` (excluded from version control via `.gitignore`)
- Guest mode uses **optional authentication** — no credentials required

## 📋 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/register` | ❌ | Create a new account |
| `POST` | `/token` | ❌ | Login & receive JWT token |
| `GET` | `/chats` | ✅ | Fetch user's chat history |
| `POST` | `/chat` | ⚡ Optional | Send a text message to AI |
| `POST` | `/chat-with-image` | ⚡ Optional | Send an image + text to AI |
| `POST` | `/chat_new` | ✅ | Create a new empty chat session |

## 👥 Team

Built with ❤️ for the Hackathon.

---

<p align="center">
  <strong>⭐ Star this repo if you like FashCo!</strong>
</p>
