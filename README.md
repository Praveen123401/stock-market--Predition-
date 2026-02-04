# Stock Market Trend Prediction 📈

A complete, production-ready **Stock Market Prediction System** using:
- ✅ **Real-time Database**: Firebase for instant data updates
- ✅ **Real-time Stock Data**: Finnhub API for live market prices
- ✅ **Machine Learning**: Random Forest + Logistic Regression for trend prediction
- ✅ **Full-Stack**: MERN (React + Node.js + MongoDB/Firebase)
- ✅ **Technical Analysis**: RSI, SMA, EMA, MACD indicators
- ✅ **Live Dashboard**: Beautiful React UI with interactive charts

## 📁 Project Structure

```
stock-market-prediction/
├── server/                      # Node.js Backend
│   ├── index.js                # Main API server
│   ├── package.json
│   └── routes/                 # API endpoints
├── client/                      # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── Dashboard.jsx   # Main dashboard
│   │   ├── App.jsx
│   │   └── index.js
│   ├── public/
│   └── package.json
├── ml_models/                   # Python ML Models
│   ├── stock_predictor.py      # ML models & analysis
│   ├── prediction_engine.py    # Real-time prediction runner
│   └── requirements.txt        # Python dependencies
├── docs/                        # Documentation
└── package.json                # Root package.json
```

## 🚀 Quick Start (Level 0 to 100)

### Level 0-10: Installation

1. **Clone/Create Project** (Already done ✅)
2. **Install Dependencies**:
```bash
cd Stock\ Market\ Trend\ Prediction
npm install
cd server && npm install
cd ../client && npm install
cd ../ml_models && pip install -r requirements.txt
```

3. **Setup Firebase** (Free Database):
   - Go to https://firebase.google.com/
   - Create a new project
   - Enable Real-time Database
   - Download service account key as `firebase-config.json`
   - Place it in `server/firebase-config.json`

4. **Get Stock Market API Key**:
   - Go to https://finnhub.io/ (FREE tier available)
   - Sign up and get your API key
   - Add to `server/.env`

### Level 10-30: Running Components

**Terminal 1 - Start Backend Server:**
```bash
cd server
npm run dev
```
✅ Server runs on http://localhost:5000

**Terminal 2 - Start Frontend:**
```bash
cd client
npm start
```
✅ Frontend runs on http://localhost:3000

**Terminal 3 - Start ML Prediction Engine:**
```bash
cd ml_models
python prediction_engine.py
```
✅ ML predictions run continuously

### Level 30-60: Understanding the Components

**Backend API Endpoints:**
- `GET /api/stock/:symbol` - Get current stock price
- `GET /api/history/:symbol?days=60` - Get historical data
- `GET /api/prediction/:symbol` - Get ML prediction
- `GET /api/stocks?symbols=AAPL,GOOGL` - Get multiple stocks
- `POST /api/watchlist` - Save user watchlist
- `GET /api/watchlist/:userId` - Get user's watchlist

**Database Structure (Firebase):**
```
/stocks/{SYMBOL}
  - price
  - change
  - timestamp
  
/predictions/{SYMBOL}
  - direction (UP/DOWN)
  - confidence
  - technical_indicators
  - timestamp

/watchlists/{userId}
  - symbols[]
```

### Level 60-80: Customization

**1. Add More Stocks to Monitor:**
Edit `ml_models/prediction_engine.py`:
```python
STOCK_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVIDIA']
# Add your stocks here
```

**2. Improve ML Models:**
- Adjust hyperparameters in `stock_predictor.py`
- Add more technical indicators
- Try different algorithms (SVM, XGBoost, Neural Networks)

**3. Customize Frontend:**
- Add more charts in `Dashboard.jsx`
- Add user authentication
- Add stock comparison
- Add portfolio tracking

### Level 80-100: Advanced Features

**1. User Authentication:**
```javascript
// Add Firebase Auth to frontend
import { signInWithGoogle } from 'firebase/auth';
```

**2. Advanced ML:**
- LSTM/RNN for sequence prediction
- Sentiment analysis from news
- Ensemble methods
- Backtesting

**3. Notifications:**
- Email alerts for predictions
- Telegram/Discord webhooks
- Price threshold notifications

**4. Deployment:**
- Deploy backend to Heroku/Railway
- Deploy frontend to Vercel/Netlify
- Setup CI/CD pipeline

## 🔌 API Usage Examples

### Get Stock Data
```bash
curl http://localhost:5000/api/stock/AAPL
```

### Get Prediction
```bash
curl http://localhost:5000/api/prediction/AAPL
```

### Get Historical Data
```bash
curl "http://localhost:5000/api/history/AAPL?days=30"
```

## 🤖 How ML Works

1. **Data Fetching**: Pulls last 60 days of stock prices
2. **Preprocessing**: Normalizes data using MinMaxScaler
3. **Model Training**: 
   - Random Forest (100 estimators)
   - Logistic Regression
4. **Ensemble Prediction**: Combines both models
5. **Technical Analysis**: Calculates RSI, SMA, EMA, MACD
6. **Output**: UP/DOWN with confidence score

## 📊 Technical Indicators

- **RSI** (Relative Strength Index): Momentum indicator (0-100)
- **SMA** (Simple Moving Average): Average price over period
- **EMA** (Exponential Moving Average): Weighted average
- **MACD** (Moving Average Convergence Divergence): Trend indicator

## 🔄 Real-time Features

✅ **Every 5 minutes** (Market hours): Stock prices updated  
✅ **Every 24 hours**: ML predictions recalculated  
✅ **Instant**: Firebase sync across all clients  
✅ **Live Charts**: Real-time dashboard updates  

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Recharts (visualizations)
- Tailwind CSS (styling)
- Axios (API calls)

**Backend:**
- Node.js + Express
- Firebase (Real-time DB)
- Finnhub API (Stock data)

**ML:**
- Python
- scikit-learn (ML models)
- pandas + numpy (data processing)
- Firebase Admin (DB access)

## ⚙️ Configuration

Create `.env` file in server folder:
```env
PORT=5000
STOCK_API_KEY=your-finnhub-key
FIREBASE_DB_URL=your-firebase-url
```

## 🚨 Troubleshooting

**Issue: API Key errors**
- Check `.env` file is in correct folder
- Verify API key at finnhub.io

**Issue: Firebase connection fails**
- Download service account from Firebase console
- Check databaseURL is correct

**Issue: Port already in use**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

## 📈 Prediction Accuracy

ML models are trained on:
- Price movements (technical)
- Trend analysis
- Historical patterns

**Note**: Stock market has inherent randomness. Use predictions as:
- One input among many
- For learning purposes
- With proper risk management

## 🚀 Next Steps

1. ✅ Get API keys (Finnhub + Firebase)
2. ✅ Run `npm install` in all folders
3. ✅ Start backend, frontend, and ML engine
4. ✅ Visit http://localhost:3000
5. ✅ Explore predictions and add stocks to watchlist

## 📚 Learn More

- Finnhub API: https://finnhub.io/docs/api
- Firebase: https://firebase.google.com/docs
- Recharts: https://recharts.org/
- scikit-learn: https://scikit-learn.org/

## 📝 License

MIT License - Free to use and modify

## 💡 Tips

- Use small amounts for testing
- Don't rely solely on AI predictions
- Always do your own research (DYOR)
- Diversify your portfolio
- Start with paper trading

---

**Made with ❤️ for Learning and Trading**

Questions? Check the docs folder or create an issue!
