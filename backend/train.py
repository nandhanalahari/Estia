"""
Estia — ML Training Pipeline
Downloads Kaggle USA Real Estate dataset, cleans data,
trains XGBoost model, and exports artifacts.
"""

import os
import json
import warnings
import pandas as pd
import numpy as np
import ssl
ssl._create_default_https_context = ssl._create_unverified_context
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
from xgboost import XGBRegressor
import joblib

warnings.filterwarnings("ignore")

# ── Paths ────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "..", "models")
DATA_DIR = os.path.join(BASE_DIR, "..", "data")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)


def load_dataset():
    """Load dataset from local CSV, KaggleHub, or HuggingFace."""
    # 1. Check local data directory first
    local_path = os.path.join(DATA_DIR, "realtor-data.zip.csv")
    if os.path.exists(local_path):
        print(f"📦 Loading dataset from local CSV: {local_path}...")
        df = pd.read_csv(local_path)
        print(f"  → Loaded {len(df)} records locally.")
        return df

    # 2. Try KaggleHub
    try:
        import kagglehub
        print("📦 Downloading latest USA Real Estate dataset via KaggleHub...")
        dataset_path = kagglehub.dataset_download("ahmedshahriarsakib/usa-real-estate-dataset")
        # Find the CSV in the downloaded path
        for root, dirs, files in os.walk(dataset_path):
            for file in files:
                if file.endswith(".csv"):
                    csv_path = os.path.join(root, file)
                    print(f"  → Found CSV: {csv_path}")
                    df = pd.read_csv(csv_path)
                    print(f"  → Loaded {len(df)} records from KaggleHub.")
                    return df
    except Exception as e:
        print(f"⚠️ KaggleHub download failed: {e}")

    # 3. Fallback to HuggingFace
    print("📦 Falling back to HuggingFace dataset...")
    from datasets import load_dataset
    dataset = load_dataset("jyunyilin/usa-real-estate")
    df = dataset["train"].to_pandas()
    print(f"  → Downloaded {len(df)} records natives.")
    return df

def clean_data(df):
    """Clean and filter the dataset."""
    print("🧹 Cleaning data...")

    # Standardize column names
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    # Drop rows missing critical fields
    required = ["price", "house_size", "bed", "bath", "zip_code", "state", "city"]
    df = df.dropna(subset=required)

    # Filter reasonable ranges and outliers
    df = df[(df["price"] > 50_000) & (df["price"] < 10_000_000)]
    df = df[(df["house_size"] > 200) & (df["house_size"] < 15_000)]
    df = df[(df["bed"] > 0) & (df["bed"] <= 8)]
    df = df[(df["bath"] > 0) & (df["bath"] <= 8)]

    # Fill acre_lot NaN with median
    df["acre_lot"] = df["acre_lot"].fillna(df["acre_lot"].median())

    # Derived features
    df["price_per_sqft"] = df["price"] / df["house_size"]

    # Ensure zip_code is string
    df["zip_code"] = df["zip_code"].astype(str).str.replace(r'\.0$', '', regex=True).str.strip().str.zfill(5)

    print(f"  → Clean rows: {len(df)}")
    return df


def encode_categoricals(df):
    """Encode city, state, zip_code as category codes and save encoders."""
    print("🔡 Encoding categorical features...")

    encoders = {}
    for col in ["city", "state", "zip_code"]:
        cat = df[col].astype("category")
        df[f"{col}_encoded"] = cat.cat.codes
        encoders[col] = dict(zip(cat, cat.cat.codes))

    # Save encoders
    joblib.dump(encoders, os.path.join(MODELS_DIR, "encoders.pkl"))
    print("  → Encoders saved")
    return df, encoders


def compute_geo_stats(df):
    """Compute ZIP-level and city-level aggregate stats for heatmaps."""
    print("🗺️  Computing geo stats...")

    zip_stats = (
        df.groupby("zip_code")
        .agg(
            avg_price=("price", "mean"),
            median_price=("price", "median"),
            avg_price_sqft=("price_per_sqft", "mean"),
            count=("price", "count"),
            avg_bed=("bed", "mean"),
            avg_bath=("bath", "mean"),
            avg_size=("house_size", "mean"),
        )
        .round(2)
    )
    zip_stats = zip_stats[zip_stats["count"] >= 3]  # Filter low-sample ZIPs

    # Add real Lat/Lng data using pgeocode
    print("📍 Resolving real Lat/Lng coordinates...")
    import pgeocode
    nomi_us = pgeocode.Nominatim('us')
    nomi_pr = pgeocode.Nominatim('pr')
    nomi_vi = pgeocode.Nominatim('vi')
    
    def get_lat_lng(z):
        try:
            res = nomi_us.query_postal_code(str(z))
            if pd.isna(res.latitude):
                res = nomi_pr.query_postal_code(str(z))
            if pd.isna(res.latitude):
                res = nomi_vi.query_postal_code(str(z))
            return res.latitude, res.longitude
        except:
            return np.nan, np.nan
            
    lats, lngs = zip(*[get_lat_lng(z) for z in zip_stats.index])
    zip_stats["lat"] = lats
    zip_stats["lng"] = lngs
    
    # Drop ZIPs that pgeocode couldn't resolve
    zip_stats = zip_stats.dropna(subset=["lat", "lng"])

    city_stats = (
        df.groupby(["state", "city"])
        .agg(
            avg_price=("price", "mean"),
            median_price=("price", "median"),
            avg_price_sqft=("price_per_sqft", "mean"),
            count=("price", "count"),
        )
        .round(2)
    )
    city_stats = city_stats[city_stats["count"] >= 5]

    # Save as JSON
    zip_stats.to_json(os.path.join(MODELS_DIR, "zip_stats.json"), orient="index")
    city_stats.reset_index().to_json(
        os.path.join(MODELS_DIR, "city_stats.json"), orient="records"
    )
    print(f"  → ZIP stats: {len(zip_stats)} ZIPs, City stats: {len(city_stats)} cities")
    return zip_stats


def train_model(df):
    """Train XGBoost regression model."""
    print("🧠 Training XGBoost model...")

    features = [
        "bed",
        "bath",
        "house_size",
        "acre_lot",
        "city_encoded",
        "state_encoded",
        "zip_code_encoded",
    ]

    X = df[features]
    y = df["price"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = XGBRegressor(
        n_estimators=400,
        learning_rate=0.05,
        max_depth=8,
        subsample=0.8,
        colsample_bytree=0.8,
        monotone_constraints={"bed": 1, "bath": 1, "house_size": 1},
        random_state=42,
        n_jobs=-1,
    )

    model.fit(
        X_train,
        y_train,
        eval_set=[(X_test, y_test)],
        verbose=50,
    )

    # Evaluate
    preds = model.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    print(f"\n📈 Model Performance:")
    print(f"   MAE:  ${mae:,.0f}")
    print(f"   R²:   {r2:.4f}")

    # Save model
    model_path = os.path.join(MODELS_DIR, "xgb_model.pkl")
    joblib.dump(model, model_path)
    print(f"  → Model saved to {model_path}")

    # Save feature names
    joblib.dump(features, os.path.join(MODELS_DIR, "feature_names.pkl"))

    return model


def main():
    df = load_dataset()
    df = clean_data(df)
    df, encoders = encode_categoricals(df)
    compute_geo_stats(df)
    train_model(df)
    print("\n✅ Training pipeline complete!")


if __name__ == "__main__":
    main()
