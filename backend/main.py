"""
Estia — FastAPI Backend
Real estate intelligence API with ML predictions, geo stats,
mortgage calculations, and Gemini-powered chatbot.
"""

import os
import json
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv

from utils import compute_fair_value, get_mortgage_rate, monthly_payment

load_dotenv()

# ── App Setup ────────────────────────────────────────────────
app = FastAPI(title="Estia API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load ML Artifacts ────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "..", "models")

model = None
encoders = None
feature_names = None
zip_stats = None
city_stats = None


def load_artifacts():
    """Load all ML artifacts at startup."""
    global model, encoders, feature_names, zip_stats, city_stats

    model_path = os.path.join(MODELS_DIR, "xgb_model.pkl")
    encoders_path = os.path.join(MODELS_DIR, "encoders.pkl")
    features_path = os.path.join(MODELS_DIR, "feature_names.pkl")
    zip_stats_path = os.path.join(MODELS_DIR, "zip_stats.json")
    city_stats_path = os.path.join(MODELS_DIR, "city_stats.json")

    if os.path.exists(model_path):
        model = joblib.load(model_path)
        print("✅ Model loaded")
    else:
        print("⚠️ No model found — run train.py first")

    if os.path.exists(encoders_path):
        encoders = joblib.load(encoders_path)
        print("✅ Encoders loaded")

    if os.path.exists(features_path):
        feature_names = joblib.load(features_path)
        print("✅ Feature names loaded")

    if os.path.exists(zip_stats_path):
        with open(zip_stats_path) as f:
            zip_stats = json.load(f)
        print(f"✅ ZIP stats loaded ({len(zip_stats)} ZIPs)")

    if os.path.exists(city_stats_path):
        with open(city_stats_path) as f:
            city_stats = json.load(f)
        print(f"✅ City stats loaded ({len(city_stats)} cities)")


@app.on_event("startup")
async def startup():
    load_artifacts()


# ── Request / Response Models ────────────────────────────────
class PredictRequest(BaseModel):
    bed: int
    bath: int
    house_size: float
    acre_lot: float = 0.25
    city: str = ""
    state: str = ""
    zip_code: str = ""


class MortgageRequest(BaseModel):
    price: float
    annual_rate: Optional[float] = None
    down_payment_pct: float = 20.0
    term_years: int = 30


class ChatRequest(BaseModel):
    message: str


# ── Helper Methods ───────────────────────────────────────────
def get_closest_zip(zip_code_str: str):
    try:
        import pgeocode
        import pandas as pd
        nomi = pgeocode.Nominatim('us')
        res = nomi.query_postal_code(str(zip_code_str))
        if pd.isna(res.latitude) or pd.isna(res.longitude):
            return None
            
        target_lat, target_lng = res.latitude, res.longitude
        closest_zip = None
        min_dist = float('inf')
        if zip_stats:
            for zc, stats in zip_stats.items():
                lat = stats.get("lat")
                lng = stats.get("lng")
                if lat and lng:
                    dist = (lat - target_lat)**2 + (lng - target_lng)**2
                    if dist < min_dist:
                        min_dist = dist
                        closest_zip = zc
        return closest_zip
    except Exception as e:
        print("Fallback zip error:", e)
        return None

# ── Endpoints ────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "name": "Estia API",
        "version": "1.0.0",
        "endpoints": ["/predict", "/geo-stats", "/mortgage-rate", "/mortgage-calc", "/chat"],
    }


@app.post("/predict")
def predict(req: PredictRequest):
    """Predict house price and compute fair value metrics."""
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded. Run train.py first.")

    # Encode categoricals
    city_code = encoders.get("city", {}).get(req.city, -1)
    state_code = encoders.get("state", {}).get(req.state, -1)
    zip_code = encoders.get("zip_code", {}).get(req.zip_code, -1)

    if zip_code == -1 and req.zip_code:
        closest_zip = get_closest_zip(req.zip_code)
        if closest_zip:
            zip_code = encoders.get("zip_code", {}).get(closest_zip, -1)
            req.zip_code = closest_zip

    input_data = pd.DataFrame(
        [
            {
                "bed": req.bed,
                "bath": req.bath,
                "house_size": req.house_size,
                "acre_lot": req.acre_lot,
                "city_encoded": city_code,
                "state_encoded": state_code,
                "zip_code_encoded": zip_code,
            }
        ]
    )

    predicted_price = float(model.predict(input_data)[0])

    # Get mortgage info
    rates = get_mortgage_rate()
    payment = monthly_payment(predicted_price, rates["rate_30yr"])

    # Get ZIP-level context if available
    zip_context = {}
    if zip_stats and req.zip_code in zip_stats:
        zs = zip_stats[req.zip_code]
        zip_context = {
            "zip_avg_price": zs.get("avg_price"),
            "zip_median_price": zs.get("median_price"),
            "zip_avg_price_sqft": zs.get("avg_price_sqft"),
            "zip_listing_count": zs.get("count"),
        }
        # Fair value vs ZIP average
        fv = compute_fair_value(predicted_price, zs.get("avg_price", predicted_price))
        zip_context["fair_value"] = fv

    return {
        "predicted_price": round(predicted_price, 2),
        "monthly_payment": payment,
        "mortgage_rate": rates,
        "zip_context": zip_context,
        "input": req.dict(),
    }


@app.get("/analytics/zip/{zip_code}")
def analytics_zip(zip_code: str):
    """Fetch zip code stats, with fallback to nearest available zip."""
    if zip_stats is None:
        raise HTTPException(status_code=503, detail="Geo stats not loaded. Run train.py first.")
        
    if zip_code in zip_stats:
        return {"zip_code": zip_code, "is_fallback": False, "stats": zip_stats[zip_code]}
        
    fallback_zip = get_closest_zip(zip_code)
    if fallback_zip and fallback_zip in zip_stats:
        return {
            "zip_code": fallback_zip,
            "is_fallback": True,
            "original_zip": zip_code,
            "stats": zip_stats[fallback_zip]
        }
        
    return {"zip_code": zip_code, "is_fallback": False, "stats": None}


@app.get("/geo-stats")
def geo_stats():
    """Return ZIP-level and city-level aggregate pricing data."""
    if zip_stats is None:
        raise HTTPException(status_code=503, detail="Geo stats not loaded. Run train.py first.")

    return {
        "zip_stats": zip_stats,
        "city_stats": city_stats,
        "zip_count": len(zip_stats) if zip_stats else 0,
        "city_count": len(city_stats) if city_stats else 0,
    }


@app.get("/mortgage-rate")
def mortgage_rate():
    """Fetch live mortgage rate."""
    return get_mortgage_rate()


@app.post("/mortgage-calc")
def mortgage_calc(req: MortgageRequest):
    """Calculate monthly payment with custom params."""
    rate = req.annual_rate
    if rate is None:
        rates = get_mortgage_rate()
        rate = rates["rate_30yr"]

    payment = monthly_payment(req.price, rate, req.down_payment_pct, req.term_years)
    return {"rate_used": rate, **payment}


@app.post("/chat")
def chat(req: ChatRequest):
    """Gemini-powered real estate advisor chatbot."""
    try:
        import google.generativeai as genai

        genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))

        # Build context with current market data
        rates = get_mortgage_rate()
        context_data = f"""
Current mortgage rates:
- 30-year fixed: {rates['rate_30yr']}%
- 15-year fixed: {rates['rate_15yr']}%
- 5/1 ARM: {rates['rate_arm5']}%
"""

        prompt = f"""You are Estia, a premium real estate intelligence AI advisor.
You help users understand housing markets, property values, mortgage dynamics,
and investment opportunities across the United States.

Use data-driven insights. Be specific with numbers when possible.
Be helpful, concise, and professional.

Current market context:
{context_data}

User question: {req.message}
"""

        model_ai = genai.GenerativeModel("gemini-2.5-flash-preview-04-17")
        response = model_ai.generate_content(prompt)

        return {"response": response.text, "context": {"rates": rates}}

    except Exception as e:
        return {
            "response": f"I apologize, but I'm having trouble connecting to the AI service. Error: {str(e)}",
            "context": {},
        }
