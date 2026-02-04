# Stock Market Trend Prediction - Complete Setup Guide

## 🎯 STEP-BY-STEP GUIDE (BEGINNER FRIENDLY)

### PART 1: GET FREE API KEYS (5 minutes)

#### Step 1.1: Get Stock Data API Key (Finnhub)
1. Go to https://finnhub.io/
2. Click "Sign Up"
3. Choose free plan
4. Verify email
5. Copy your API key
6. Save it - you'll need it later

#### Step 1.2: Get Firebase Database (Google)
1. Go to https://firebase.google.com/
2. Click "Get Started"
3. Create New Project
   - Name: "stock-prediction"
   - Continue through steps
   - Wait for setup (2-3 minutes)
4. Go to "Realtime Database"
5. Click "Create Database"
6. Choose "Start in test mode"
7. Go to "Project Settings" (⚙️ icon)
8. Click "Service Accounts"
9. Click "Generate Private Key"
10. Save the JSON file as `firebase-config.json`
11. Move it to: `server/firebase-config.json`

---

### PART 2: INSTALL EVERYTHING (10 minutes)

#### Step 2.1: Open Terminal/PowerShell
```bash
# Navigate to project folder
cd "C:\Users\prave\Desktop\Stock Market Trend Prediction"
```

#### Step 2.2: Install Node.js (if not installed)
- Download from https://nodejs.org/
- Choose LTS version
- Install and restart terminal

#### Step 2.3: Install Python (if not installed)
- Download from https://python.org/
- **IMPORTANT**: Check "Add Python to PATH" during install
- Install and restart terminal

#### Step 2.4: Install All Dependencies
```bash
# Terminal 1: Install root dependencies
npm install

# Terminal 1: Install backend
cd server
npm install

# Terminal 1: Install frontend (from server folder)
cd ../client
npm install

# Terminal 1: Install ML dependencies
cd ../ml_models
pip install -r requirements.txt
```

---

### PART 3: SETUP ENVIRONMENT VARIABLES (5 minutes)

#### Step 3.1: Create Backend Configuration
1. Open `server/` folder
2. Create new file: `.env`
3. Copy this content:

```env
PORT=5000
NODE_ENV=development
STOCK_API_KEY=YOUR-FINNHUB-KEY-HERE
STOCK_API_URL=https://finnhub.io/api/v1
FIREBASE_DB_URL=https://stock-prediction-default-rtdb.firebaseio.com
```

4. Replace `YOUR-FINNHUB-KEY-HERE` with your actual Finnhub key

#### Step 3.2: Create Frontend Configuration
1. Open `client/` folder
2. Create new file: `.env`
3. Copy this content:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

### PART 4: START EVERYTHING (Open 3 terminals)

#### TERMINAL 1: Backend Server
```bash
cd server
npm run dev
```
✅ You should see: "Stock Market Prediction Server Running on: http://localhost:5000"

#### TERMINAL 2: Frontend Dashboard
```bash
cd client
npm start
```
✅ It will automatically open http://localhost:3000 in your browser

#### TERMINAL 3: ML Prediction Engine
```bash
cd ml_models
python prediction_engine.py
```
✅ You should see: "🤖 Stock Prediction Engine Started"

---

### PART 5: USE THE DASHBOARD (NOW!)

1. Open http://localhost:3000 in browser
2. You should see the beautiful dashboard
3. Select a stock symbol (AAPL, GOOGL, MSFT, etc.)
4. View:
   - 📊 Live price
   - 📈 ML prediction (UP or DOWN)
   - 🎯 Confidence score
   - 📉 Technical indicators (RSI, SMA, EMA, MACD)
   - 📊 Price chart for last 30 days

---

## 📖 WHAT EACH FOLDER DOES

### `server/` - Backend API
- Handles all requests from frontend
- Connects to Firebase database
- Fetches data from Finnhub API
- Updates predictions every 24 hours

### `client/` - Frontend Dashboard
- Beautiful user interface
- Interactive charts
- Real-time updates
- Stock selector
- Watchlist management

### `ml_models/` - Machine Learning
- Predicts stock trends (UP or DOWN)
- Uses historical price data
- Runs predictions every hour
- Saves results to Firebase

---

## 🔍 UNDERSTANDING THE FLOW

```
1. User opens http://localhost:3000
   ↓
2. Frontend asks Backend: "What's AAPL price?"
   ↓
3. Backend fetches from Finnhub API: "AAPL is $150.25"
   ↓
4. Backend also gets from Firebase DB: "ML says: UP (95% confident)"
   ↓
5. Frontend displays everything on dashboard with charts
   ↓
6. ML Engine continuously gets new data and updates predictions
```

---

## 🛠️ IF SOMETHING BREAKS

### Problem: "Port 5000 already in use"
```bash
# Kill the process using port 5000
taskkill /F /IM node.exe
```

### Problem: "API Key not working"
- Check your .env file has correct Finnhub key
- Restart backend server

### Problem: "Firebase connection error"
- Check `server/firebase-config.json` exists
- Make sure file has correct content from Firebase

### Problem: "Python not found"
```bash
# Check if Python installed
python --version

# If not, download from python.org
```

### Problem: "npm not found"
```bash
# Check if Node installed
node --version

# If not, download from nodejs.org
```

---

## 📊 HOW PREDICTIONS WORK

### Step 1: Collect Data
- Get last 60 days of stock prices
- Calculate technical indicators

### Step 2: ML Training
```
Price Data → Random Forest Model → Prediction
          → Logistic Regression → Prediction
          → Combine Results → Final Answer
```

### Step 3: Calculate Confidence
- How sure is the model?
- 0-100% confidence score

### Step 4: Output
```
Direction: UP or DOWN
Confidence: 75-95%
Valid for: 24 hours
```

---

## 🎮 FEATURES TO TRY

### 1. View Predictions
- Select stock from dropdown
- See ML prediction (UP/DOWN)
- Check confidence score

### 2. View Technical Indicators
- RSI: 0-100 (above 70 = overbought, below 30 = oversold)
- SMA: Simple moving average
- EMA: Exponential moving average
- MACD: Trend indicator

### 3. View Price Chart
- See last 30 days of prices
- Open/Close/High/Low prices
- Visual trend analysis

### 4. Real-time Updates
- Prices update every 5 minutes
- Predictions update every 24 hours
- All via Firebase (instant sync)

---

## 📈 MAKING MONEY (Safe Tips)

⚠️ **DO NOT** invest real money without understanding!

✅ DO:
- Paper trade first (fake money)
- Use predictions as 1 of many signals
- Never invest more than you can lose
- Diversify your portfolio
- Always research before trading

❌ DON'T:
- Rely 100% on AI predictions
- Invest without understanding
- Trade with emotion
- Use all your money on one stock
- Ignore fundamental analysis

---

## 🚀 ADVANCED FEATURES (After Understanding Basics)

### Add More Stocks
Edit `ml_models/prediction_engine.py`:
```python
STOCK_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA']
# Add more symbols here
```

### Improve ML Models
- Change hyperparameters
- Try new algorithms
- Add more indicators
- Use more data

### Deploy Online
- Backend to Heroku
- Frontend to Vercel
- Database: Firebase (already online)

### Add Features
- User accounts
- Email alerts
- Portfolio tracking
- News integration

---

## 📞 NEED HELP?

1. **Check logs in terminal** - they explain errors
2. **Verify API keys** - most common issue
3. **Restart all 3 terminals**
4. **Check internet connection**
5. **Read error messages carefully**

---

## 💡 LEARNING RESOURCES

- **Stock Basics**: https://www.investopedia.com/
- **Technical Analysis**: https://www.investopedia.com/terms/t/technicalanalysis.asp
- **Machine Learning**: https://www.coursera.org/courses/machine-learning
- **Firebase**: https://firebase.google.com/docs
- **React**: https://react.dev/

---

## ✅ CHECKLIST

- [ ] Downloaded Finnhub API key
- [ ] Created Firebase project
- [ ] Downloaded firebase-config.json
- [ ] Created .env file in server/
- [ ] Created .env file in client/
- [ ] Ran: npm install (root)
- [ ] Ran: npm install (server)
- [ ] Ran: npm install (client)
- [ ] Ran: pip install (ml_models)
- [ ] Started Terminal 1: Backend
- [ ] Started Terminal 2: Frontend
- [ ] Started Terminal 3: ML Engine
- [ ] Opened http://localhost:3000
- [ ] Selected a stock
- [ ] Saw prediction and chart
- [ ] Celebrating! 🎉

---

**You now have a COMPLETE stock market prediction system!**

It took a lot of setup, but you learned:
- ✅ Full-Stack Development
- ✅ Real-time Databases
- ✅ Machine Learning
- ✅ API Integration
- ✅ Frontend Development

**Ready to learn more? Modify the project and experiment!**
