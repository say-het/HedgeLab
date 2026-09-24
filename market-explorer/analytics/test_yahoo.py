import yfinance as yf

ticker = yf.Ticker("RELIANCE.NS")

data = ticker.history(
    start="2025-01-01",
    end="2025-02-01",
    interval="1d",
    auto_adjust=False
)

print(data)