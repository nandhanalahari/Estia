# 🏡 ESTIA — Real Estate Intelligence Platform

A full-stack ML-powered real estate intelligence platform that combines house price prediction, geographic market analysis, live mortgage simulations, and an AI chatbot advisor.

## Quick Start

### Backend
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload
```
Backend runs at `http://localhost:8000`

### Frontend
```bash
cd frontend
npm run dev
```
Frontend runs at `http://localhost:5173`

### Train ML Model (first time)
```bash
cd backend
source venv/bin/activate
python train.py
```

## Features
- 🧠 **ML Price Prediction** — XGBoost model trained on 1.6M US listings
- 🗺️ **Interactive Map** — Mapbox heatmap of 23K+ ZIP codes
- 💰 **Mortgage Simulator** — Real-time payment calculations with adjustable sliders
- 🤖 **AI Advisor** — Gemini-powered real estate chatbot
- 📊 **Fair Value Engine** — Undervalued / overpriced detection per ZIP

## Tech Stack
- **Backend:** Python, FastAPI, XGBoost, Pandas, Scikit-learn
- **Frontend:** React (Vite), Mapbox GL JS, Chart.js, TailwindCSS v4
- **AI:** Google Gemini 2.5 Flash
- **Data:** Kaggle USA Real Estate Dataset, API Ninjas Mortgage Rates
