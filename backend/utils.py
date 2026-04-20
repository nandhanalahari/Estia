"""
Estia — Utility functions
Fair value engine, mortgage rate fetching, payment calculations.
"""

import os
import requests
from dotenv import load_dotenv

load_dotenv()

API_NINJAS_KEY = os.getenv("API_NINJAS_KEY", "")


def compute_fair_value(predicted_price: float, actual_price: float) -> dict:
    """
    Compute fair value ratio.
    Returns dict with ratio and label.
    
    < -0.1 → undervalued (good buy)
    -0.1 to 0.1 → fair
    > 0.1 → overpriced
    """
    if predicted_price == 0:
        return {"ratio": 0, "label": "unknown", "color": "gray"}

    ratio = (predicted_price - actual_price) / predicted_price

    if ratio > 0.1:
        label = "undervalued"
        color = "#10b981"  # green
    elif ratio < -0.1:
        label = "overpriced"
        color = "#ef4444"  # red
    else:
        label = "fair"
        color = "#f59e0b"  # amber

    return {
        "ratio": round(ratio, 4),
        "label": label,
        "color": color,
        "percentage": f"{abs(ratio)*100:.1f}%",
    }


def get_mortgage_rate() -> dict:
    """Fetch current 30-year fixed mortgage rate from API Ninjas."""
    try:
        url = "https://api.api-ninjas.com/v1/mortgagerate"
        headers = {"X-Api-Key": API_NINJAS_KEY}
        res = requests.get(url, headers=headers, timeout=10)
        res.raise_for_status()
        data = res.json()

        if isinstance(data, list) and len(data) > 0:
            return {
                "rate_30yr": data[0].get("frm_30", 6.5),
                "rate_15yr": data[0].get("frm_15", 5.8),
                "rate_arm5": data[0].get("arm_5", 6.0),
            }
    except Exception as e:
        print(f"⚠️ Mortgage rate API error: {e}")

    # Fallback rates
    return {"rate_30yr": 6.5, "rate_15yr": 5.8, "rate_arm5": 6.0}


def monthly_payment(
    price: float,
    annual_rate: float,
    down_payment_pct: float = 20.0,
    term_years: int = 30,
) -> dict:
    """
    Calculate monthly mortgage payment using amortization formula.
    
    Args:
        price: Home price in dollars
        annual_rate: Annual interest rate as percentage (e.g., 6.5)
        down_payment_pct: Down payment as percentage (e.g., 20.0)
        term_years: Loan term in years (default 30)
    
    Returns:
        Dict with payment breakdown
    """
    down_payment = price * (down_payment_pct / 100)
    loan_amount = price - down_payment

    if annual_rate <= 0 or loan_amount <= 0:
        return {
            "monthly": 0,
            "loan_amount": loan_amount,
            "down_payment": down_payment,
            "total_interest": 0,
            "total_cost": price,
        }

    r = annual_rate / 100 / 12  # monthly rate
    n = term_years * 12  # total payments

    monthly = loan_amount * (r * (1 + r) ** n) / ((1 + r) ** n - 1)
    total_cost = monthly * n + down_payment
    total_interest = total_cost - price

    return {
        "monthly": round(monthly, 2),
        "loan_amount": round(loan_amount, 2),
        "down_payment": round(down_payment, 2),
        "total_interest": round(total_interest, 2),
        "total_cost": round(total_cost, 2),
    }
