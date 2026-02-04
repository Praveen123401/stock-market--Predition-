# 📈 Stock Market Prediction Project

> A complete, fully functional stock market trend prediction system built from scratch

## ✨ What You Have

A **production-ready** stock market prediction platform with:

✅ **Real-time Database** - Firebase for instant updates  
✅ **Live Stock Data** - Finnhub API for market prices  
✅ **AI Predictions** - ML models for trend forecasting  
✅ **Beautiful Dashboard** - React UI with interactive charts  
✅ **Technical Analysis** - 4+ indicators (RSI, SMA, EMA, MACD)  
✅ **Auto Updates** - Cron jobs for continuous monitoring  

## 🚀 Quick Launch (3 Terminals)

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start

# Terminal 3 - ML Engine
cd ml_models
python prediction_engine.py
```

Then open: **http://localhost:3000** ✨

## 📁 Project Architecture

```
📦 Stock Market Prediction
├── 🔧 server/                Backend (Node.js + Express)
│   ├── index.js             Main API
│   └── package.json
├── 🎨 client/               Frontend (React)
│   ├── src/
│   │   ├── components/Dashboard.jsx
│   │   └── App.jsx
│   └── package.json
├── 🤖 ml_models/            Machine Learning (Python)
│   ├── stock_predictor.py   ML models
│   ├── prediction_engine.py Real-time runner
│   └── requirements.txt
└── 📚 docs/                 Documentation
```

## 🎯 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/stock/:symbol` | Get current price |
| GET | `/api/history/:symbol` | Get price history |
| GET | `/api/prediction/:symbol` | Get ML prediction |
| GET | `/api/stocks?symbols=AAPL,GOOGL` | Get multiple stocks |
| POST | `/api/watchlist` | Save watchlist |
| GET | `/api/watchlist/:userId` | Get watchlist |

## 🤖 ML Models

**Uses Ensemble Approach:**
- Random Forest (100 trees)
- Logistic Regression
- Ensemble voting for final prediction

**Indicators Calculated:**
- RSI (Relative Strength Index)
- SMA (Simple Moving Average)
- EMA (Exponential Moving Average)
- MACD (Moving Average Convergence Divergence)

## 📊 Database Schema (Firebase)

```json
{
  "stocks": {
    "AAPL": {
      "price": 150.25,
      "change": -2.5,
      "timestamp": "2024-02-03T10:30:00Z"
    }
  },
  "predictions": {
    "AAPL": {
      "direction": "UP",
      "confidence": 0.87,
      "timestamp": "2024-02-03T10:00:00Z"
    }
  },
  "watchlists": {
    "user123": {
      "symbols": ["AAPL", "GOOGL", "MSFT"]
    }
  }
}
```

## 🔑 Required API Keys

1. **Finnhub** (Stock Data) - https://finnhub.io/ (FREE)
2. **Firebase** (Database) - https://firebase.google.com/ (FREE)

## 📖 Documentation Files

- `README.md` - Project overview
- `docs/SETUP_GUIDE.md` - Complete setup instructions
- `docs/API_REFERENCE.md` - API documentation
- `server/.env.example` - Environment variables template

## ⚙️ Configuration

Create `.env` in `server/`:
```env
PORT=5000
STOCK_API_KEY=your-finnhub-key
STOCK_API_URL=https://finnhub.io/api/v1
```

Create `.env` in `client/`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🎓 What You Learned

✅ Full-Stack MERN Development  
✅ Real-time Database Integration  
✅ Machine Learning Implementation  
✅ API Integration  
✅ Frontend Development  
✅ Backend Architecture  
✅ DevOps & Deployment Basics  

## 🚀 Next Steps

1. **Customize ML Models** - Try new algorithms
2. **Add More Stocks** - Monitor more symbols
3. **User Authentication** - Add login system
4. **Notifications** - Email/SMS alerts
5. **Deploy** - Make it available online
6. **Advanced Features** - Backtesting, portfolio tracking

## 📈 Live Features

| Feature | Status | Update Freq |
|---------|--------|------------|
| Stock Prices | ✅ Live | Every 5 min |
| ML Predictions | ✅ Active | Every 24 hrs |
| Technical Indicators | ✅ Real-time | Every 5 min |
| Dashboard | ✅ Interactive | Instant |
| Watchlist | ✅ Saved | On demand |

## 💡 Important Notes

⚠️ Stock predictions are based on **historical patterns**  
⚠️ **No guarantee** of future performance  
⚠️ Use as **one input** among many signals  
⚠️ Always do **your own research** (DYOR)  
⚠️ Never invest more than you can **afford to lose**  

## 🎉 You're Ready!

Everything is setup and ready to run. Just:

1. Get your API keys
2. Update `.env` files
3. Run the 3 commands
4. Open dashboard
5. Start exploring!

---

**Happy Trading! 📊✨**

For detailed setup instructions, see `docs/SETUP_GUIDE.md`
