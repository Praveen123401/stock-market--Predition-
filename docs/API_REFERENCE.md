# 📚 Stock Market Prediction API Reference

Complete documentation for all API endpoints.

## 🔌 Base URL
```
http://localhost:5000/api
```

## 📋 Endpoints

### 1. Get Current Stock Data
**Endpoint:** `GET /stock/:symbol`

**Description:** Get the current price and basic info for a stock

**Parameters:**
- `symbol` (required) - Stock symbol (e.g., AAPL, GOOGL)

**Example Request:**
```bash
curl http://localhost:5000/api/stock/AAPL
```

**Response:**
```json
{
  "symbol": "AAPL",
  "price": 150.25,
  "change": -2.50,
  "changePercent": -1.64,
  "high": 152.30,
  "low": 148.50,
  "open": 151.00,
  "timestamp": "2024-02-03T14:30:00Z"
}
```

---

### 2. Get Stock Prediction
**Endpoint:** `GET /prediction/:symbol`

**Description:** Get AI prediction for stock direction

**Parameters:**
- `symbol` (required) - Stock symbol

**Example Request:**
```bash
curl http://localhost:5000/api/prediction/AAPL
```

**Response:**
```json
{
  "symbol": "AAPL",
  "direction": "UP",
  "confidence": 0.87,
  "current_price": 150.25,
  "technical_indicators": {
    "sma_20": 149.50,
    "ema_20": 150.10,
    "rsi_14": 65.23,
    "macd": {
      "macd": 0.1234,
      "signal": 0.1100,
      "histogram": 0.0134
    }
  },
  "timestamp": "2024-02-03T10:00:00Z",
  "valid_until": "2024-02-04T10:00:00Z"
}
```

---

### 3. Get Historical Price Data
**Endpoint:** `GET /history/:symbol?days=60`

**Description:** Get historical price data for analysis

**Parameters:**
- `symbol` (required) - Stock symbol
- `days` (optional) - Number of days (default: 60, max: 365)

**Example Request:**
```bash
curl "http://localhost:5000/api/history/AAPL?days=30"
```

**Response:**
```json
{
  "symbol": "AAPL",
  "candles": [
    {
      "close": 148.50,
      "open": 149.00,
      "high": 150.25,
      "low": 148.00,
      "volume": 50000000,
      "timestamp": "2024-02-01T20:00:00Z"
    },
    {
      "close": 150.25,
      "open": 148.50,
      "high": 151.00,
      "low": 148.25,
      "volume": 45000000,
      "timestamp": "2024-02-02T20:00:00Z"
    }
  ]
}
```

---

### 4. Get Multiple Stocks
**Endpoint:** `GET /stocks?symbols=AAPL,GOOGL,MSFT`

**Description:** Get current data for multiple stocks at once

**Parameters:**
- `symbols` (required) - Comma-separated list of stock symbols

**Example Request:**
```bash
curl "http://localhost:5000/api/stocks?symbols=AAPL,GOOGL,MSFT"
```

**Response:**
```json
[
  {
    "symbol": "AAPL",
    "price": 150.25,
    "change": -2.50,
    "changePercent": -1.64
  },
  {
    "symbol": "GOOGL",
    "price": 138.50,
    "change": 1.25,
    "changePercent": 0.91
  },
  {
    "symbol": "MSFT",
    "price": 375.00,
    "change": 2.50,
    "changePercent": 0.67
  }
]
```

---

### 5. Save User Watchlist
**Endpoint:** `POST /watchlist`

**Description:** Save a watchlist of stocks for a user

**Request Body:**
```json
{
  "userId": "user123",
  "symbols": ["AAPL", "GOOGL", "MSFT", "AMZN"]
}
```

**Example Request:**
```bash
curl -X POST http://localhost:5000/api/watchlist \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "symbols": ["AAPL", "GOOGL", "MSFT"]
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Watchlist saved"
}
```

---

### 6. Get User Watchlist
**Endpoint:** `GET /watchlist/:userId`

**Description:** Retrieve a user's saved watchlist

**Parameters:**
- `userId` (required) - User ID

**Example Request:**
```bash
curl http://localhost:5000/api/watchlist/user123
```

**Response:**
```json
{
  "symbols": ["AAPL", "GOOGL", "MSFT", "AMZN"],
  "updatedAt": "2024-02-03T10:30:00Z"
}
```

---

### 7. Save Prediction to Database
**Endpoint:** `POST /prediction/save`

**Description:** Save a prediction to the database

**Request Body:**
```json
{
  "symbol": "AAPL",
  "prediction": {
    "direction": "UP",
    "confidence": 0.87
  },
  "confidence": 0.87,
  "direction": "UP"
}
```

**Example Request:**
```bash
curl -X POST http://localhost:5000/api/prediction/save \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "AAPL",
    "prediction": {
      "direction": "UP",
      "confidence": 0.87
    },
    "confidence": 0.87,
    "direction": "UP"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Prediction saved"
}
```

---

### 8. Health Check
**Endpoint:** `GET /health`

**Description:** Check if API is running

**Example Request:**
```bash
curl http://localhost:5000/api/health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-02-03T14:30:00Z",
  "message": "Stock Market Prediction API is running"
}
```

---

## 🔑 Data Types

### Stock Price Object
```json
{
  "symbol": "AAPL",           // Stock ticker
  "price": 150.25,             // Current price
  "change": -2.50,             // $ change
  "changePercent": -1.64,      // % change
  "high": 152.30,              // Daily high
  "low": 148.50,               // Daily low
  "open": 151.00,              // Opening price
  "timestamp": "ISO 8601"      // Time
}
```

### Prediction Object
```json
{
  "direction": "UP|DOWN",       // Predicted direction
  "confidence": 0.87,           // 0-1 confidence score
  "timestamp": "ISO 8601"       // Prediction time
}
```

### Candle Object (OHLCV)
```json
{
  "open": 148.50,              // Opening price
  "high": 151.00,              // High price
  "low": 148.00,               // Low price
  "close": 150.25,             // Closing price
  "volume": 50000000,          // Trading volume
  "timestamp": "ISO 8601"      // Time
}
```

---

## 📊 Technical Indicators

### RSI (Relative Strength Index)
- **Range:** 0-100
- **Interpretation:**
  - Above 70: Overbought (potential sell)
  - Below 30: Oversold (potential buy)
  - 40-60: Neutral zone

### SMA (Simple Moving Average)
- Average of closing prices over period
- Smooths out price fluctuations
- 20-day SMA is common

### EMA (Exponential Moving Average)
- Weighted average (recent prices weighted more)
- Faster response to price changes
- 20-day EMA is common

### MACD (Moving Average Convergence Divergence)
- Trend-following momentum indicator
- Components:
  - MACD: 12-day EMA - 26-day EMA
  - Signal: 9-day EMA of MACD
  - Histogram: MACD - Signal

---

## 🚨 Error Responses

### 400 Bad Request
```json
{
  "error": "Symbols parameter required"
}
```

### 404 Not Found
```json
{
  "error": "Stock not found"
}
```

### 500 Server Error
```json
{
  "error": "Internal server error message"
}
```

---

## 💡 Usage Examples

### JavaScript/React
```javascript
// Get stock price
const getStock = async (symbol) => {
  const response = await fetch(`http://localhost:5000/api/stock/${symbol}`);
  return await response.json();
};

// Get prediction
const getPrediction = async (symbol) => {
  const response = await fetch(`http://localhost:5000/api/prediction/${symbol}`);
  return await response.json();
};
```

### Python
```python
import requests

# Get stock
response = requests.get('http://localhost:5000/api/stock/AAPL')
data = response.json()

# Get prediction
response = requests.get('http://localhost:5000/api/prediction/AAPL')
prediction = response.json()
```

### cURL
```bash
# Get stock
curl http://localhost:5000/api/stock/AAPL

# Get prediction
curl http://localhost:5000/api/prediction/AAPL

# Get multiple stocks
curl "http://localhost:5000/api/stocks?symbols=AAPL,GOOGL,MSFT"

# Get history
curl "http://localhost:5000/api/history/AAPL?days=30"
```

---

## ⏱️ Rate Limits

- **Free Tier:** 100 requests/minute
- **Backend:** No internal limits
- **External APIs:** Based on Finnhub plan

---

## 🔄 Update Frequency

| Data | Frequency |
|------|-----------|
| Stock Prices | Every 5 minutes |
| Predictions | Every 24 hours |
| Technical Indicators | Every 5 minutes |
| Historical Data | Daily |

---

## 📝 Notes

- All timestamps are in ISO 8601 format
- Prices are in USD
- Confidence is a decimal (0-1), multiply by 100 for percentage
- Predictions are updated automatically by the ML engine
- All responses include a timestamp

---

**API Version:** 1.0  
**Last Updated:** February 2024
