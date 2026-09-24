import requests
import yfinance as yf

SYMBOL = "RELIANCE"
YAHOO_SYMBOL = "RELIANCE.NS"

ticker = yf.Ticker(YAHOO_SYMBOL)

data = ticker.history(
    start="2025-01-01",
    end="2026-01-01",
    interval="1d",
    auto_adjust=False
)

candles = []

for timestamp, row in data.iterrows():

    candles.append({
        "timestamp": timestamp.isoformat(),
        "open": float(row["Open"]),
        "high": float(row["High"]),
        "low": float(row["Low"]),
        "close": float(row["Close"]),
        "volume": int(row["Volume"])
    })

payload = {
    "symbol": SYMBOL,
    "candles": candles
}

response = requests.post(
    "http://localhost:8080/api/market-data/historical",
    json=payload
)

print("Status:", response.status_code)
print("Response:", response.json())