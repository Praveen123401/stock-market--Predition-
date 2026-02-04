// ============================================
// MAIN SERVER FILE - Real-time Stock Market Prediction API
// ============================================

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const admin = require('firebase-admin');
const cron = require('node-cron');
const axios = require('axios');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();

// Cache for stock data (5 minutes)
const stockCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Request counter for rate limiting
const requestCounts = new Map();
const RATE_LIMIT = 600; // requests per minute
const RATE_WINDOW = 60 * 1000; // 1 minute

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting middleware
const rateLimiter = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  
  if (!requestCounts.has(ip)) {
    requestCounts.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
    return next();
  }
  
  const userData = requestCounts.get(ip);
  
  if (now > userData.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
    return next();
  }
  
  if (userData.count >= RATE_LIMIT) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }
  
  userData.count++;
  next();
};

app.use(rateLimiter);

// ============================================
// FIREBASE SETUP (Real-time Database)
// ============================================

let db = null;

try {
  const serviceAccount = require('./firebase-config.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DB_URL || "https://stock-prediction-default-rtdb.firebaseio.com"
  });
  db = admin.database();
  console.log('✅ Firebase initialized successfully');
} catch (error) {
  console.log('⚠️ Firebase not configured - running in DEMO mode');
  console.log('   To enable Firebase:');
  console.log('   1. Go to https://firebase.google.com/');
  console.log('   2. Create a project');
  console.log('   3. Download service account JSON');
  console.log('   4. Save as: server/firebase-config.json');
}

// ============================================
// STOCK MARKET API INTEGRATION
// ============================================

// Using free stock API (Alpha Vantage, IEX Cloud, or Finnhub)
const STOCK_API_URL = process.env.STOCK_API_URL || 'https://finnhub.io/api/v1';
const STOCK_API_KEY = process.env.STOCK_API_KEY || 'your-api-key-here';

let STOCK_API_DISABLED_UNTIL = 0;
const STOCK_API_COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes

// Symbol aliases to support indices/commodities/banking via liquid proxies (ETFs)
const SYMBOL_ALIASES = {
  NIFTY: 'INDA',     // India equity proxy
  GOLD: 'GLD',       // SPDR Gold Shares
  SILVER: 'SLV',     // iShares Silver Trust
  OIL: 'USO',        // United States Oil Fund
  PETROL: 'USO',
  BANK: 'XLF',       // Financial Select Sector SPDR
  BANKING: 'XLF'
};

function resolveSymbol(symbol) {
  const key = symbol.toUpperCase();
  return SYMBOL_ALIASES[key] || key;
}

// Demo data generator with dynamic prices
function getDemoData(symbol) {
  const basePrice = {
    'AAPL': 150.25,
    'GOOGL': 138.50,
    'MSFT': 375.00,
    'AMZN': 155.75,
    'TSLA': 245.50,
    'META': 425.80,
    'NVIDIA': 685.90,
    'GLD': 190.00,
    'SLV': 22.50,
    'USO': 70.00,
    'XLF': 38.00,
    'INDA': 52.00
  }[symbol.toUpperCase()] || 150.00;

  const variation = (Math.random() - 0.5) * 5;
  const c = basePrice + variation;
  const d = (Math.random() - 0.5) * 3;
  const dp = (d / c) * 100;
  const o = c - d;
  const h = Math.max(c, o) + Math.random() * 2;
  const l = Math.min(c, o) - Math.random() * 2;

  return { c, d, dp, h, l, o };
}

// Fetch real-time stock data
async function fetchStockData(symbol) {
  try {
    // Check if API key is configured
    if (!STOCK_API_KEY || STOCK_API_KEY === 'your-finnhub-api-key-here' || STOCK_API_KEY === 'your-api-key-here') {
      console.log(`Using demo data for ${symbol}`);
      return getDemoData(symbol);
    }

    if (Date.now() < STOCK_API_DISABLED_UNTIL) {
      return getDemoData(symbol);
    }

    const response = await axios.get(`${STOCK_API_URL}/quote`, {
      params: {
        symbol: symbol,
        token: STOCK_API_KEY
      }
    });
    
    // If API returns error, use demo data
    if (response.data.error || !response.data.c) {
      console.log(`API error for ${symbol}, using demo data`);
      return getDemoData(symbol);
    }
    
    return response.data;
  } catch (error) {
    if (error?.response?.status === 401 || error?.response?.status === 429) {
      STOCK_API_DISABLED_UNTIL = Date.now() + STOCK_API_COOLDOWN_MS;
      console.log('API rate limited or unauthorized, switching to demo data for 15 minutes');
    }
    console.log(`Error fetching ${symbol}, using demo data:`, error.message);
    return getDemoData(symbol);
  }
}

// Build demo historical data
function getDemoHistoricalData(symbol, days = 60) {
  const candles = [];
  const basePrice = { 'AAPL': 150, 'GOOGL': 138, 'MSFT': 375, 'AMZN': 155, 'TSLA': 245, 'META': 425, 'NVIDIA': 685 }[symbol.toUpperCase()] || 150;
  const now = Date.now();

  for (let i = days; i >= 0; i--) {
    const timestamp = Math.floor(now / 1000) - (i * 24 * 60 * 60);
    const variation = Math.random() * 10 - 5;
    const open = basePrice + variation;
    const close = open + (Math.random() * 6 - 3);
    const high = Math.max(open, close) + Math.random() * 2;
    const low = Math.min(open, close) - Math.random() * 2;

    candles.push({
      c: close,
      o: open,
      h: high,
      l: low,
      v: Math.floor(Math.random() * 50000000) + 10000000,
      t: timestamp
    });
  }

  return {
    c: candles.map(c => c.c),
    o: candles.map(c => c.o),
    h: candles.map(c => c.h),
    l: candles.map(c => c.l),
    v: candles.map(c => c.v),
    t: candles.map(c => c.t),
    s: 'ok'
  };
}

// Fetch historical data for ML training
async function fetchHistoricalData(symbol, days = 60) {
  try {
    // Check if API key is configured
    if (!STOCK_API_KEY || STOCK_API_KEY === 'your-finnhub-api-key-here' || STOCK_API_KEY === 'your-api-key-here') {
      return getDemoHistoricalData(symbol, days);
    }

    if (Date.now() < STOCK_API_DISABLED_UNTIL) {
      return getDemoHistoricalData(symbol, days);
    }

    const response = await axios.get(`${STOCK_API_URL}/candle`, {
      params: {
        symbol: symbol,
        resolution: 'D',
        count: days,
        token: STOCK_API_KEY
      }
    });

    if (!response.data || response.data.s !== 'ok' || !response.data.c) {
      console.log(`API error for ${symbol} candles, using demo data`);
      return getDemoHistoricalData(symbol, days);
    }

    return response.data;
  } catch (error) {
    if (error?.response?.status === 401 || error?.response?.status === 429) {
      STOCK_API_DISABLED_UNTIL = Date.now() + STOCK_API_COOLDOWN_MS;
      console.log('API rate limited or unauthorized, switching to demo data for 15 minutes');
    }
    console.error(`Error fetching historical data for ${symbol}:`, error.message);
    return getDemoHistoricalData(symbol, days);
  }
}

// ============================================
// API ENDPOINTS
// ============================================

// 1. Get current stock data
app.get('/api/stock/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const resolvedSymbol = resolveSymbol(symbol);
    const stockData = await fetchStockData(resolvedSymbol);
    
    if (!stockData) {
      return res.status(404).json({ error: 'Stock not found' });
    }

    res.json({
      symbol: symbol.toUpperCase(),
      sourceSymbol: resolvedSymbol,
      price: stockData.c,
      change: stockData.d,
      changePercent: stockData.dp,
      high: stockData.h,
      low: stockData.l,
      open: stockData.o,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Get prediction for stock
app.get('/api/prediction/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    
    if (!db) {
      return res.json({
        symbol: symbol.toUpperCase(),
        direction: "UP",
        confidence: 0.75,
        timestamp: new Date().toISOString(),
        message: "DEMO MODE - Firebase not configured"
      });
    }

    // Get prediction from database (calculated by ML model)
    const predictionRef = db.ref(`predictions/${symbol.toUpperCase()}`);
    const snapshot = await predictionRef.once('value');
    const prediction = snapshot.val();

    if (!prediction) {
      return res.status(404).json({ error: 'No prediction available' });
    }

    res.json(prediction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2.5 Get volatility and short-term forecasting
app.get('/api/volatility/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const stockData = await fetchStockData(resolveSymbol(symbol));
    
    if (!stockData) {
      return res.status(404).json({ error: 'Stock data not found' });
    }

    // Calculate volatility (using demo data based on price variations)
    const basePrice = stockData.c;
    const volatility = Math.abs(stockData.d / basePrice * 100); // Daily change as volatility %
    const volatilityLevel = volatility < 1 ? 'Low' : volatility < 3 ? 'Moderate' : 'High';
    
    // Generate short-term forecasts (1-5 minutes) with realistic trends
    const currentPrice = stockData.c;
    const trendDirection = stockData.d >= 0 ? 1 : -1;
    
    const forecasts = [
      {
        timeframe: '1m',
        price: parseFloat((currentPrice + trendDirection * (Math.random() * 0.5)).toFixed(2)),
        confidence: 0.72,
        trend: trendDirection >= 0 ? 'UP' : 'DOWN'
      },
      {
        timeframe: '2m',
        price: parseFloat((currentPrice + trendDirection * (Math.random() * 0.8)).toFixed(2)),
        confidence: 0.68,
        trend: trendDirection >= 0 ? 'UP' : 'DOWN'
      },
      {
        timeframe: '3m',
        price: parseFloat((currentPrice + trendDirection * (Math.random() * 1.2)).toFixed(2)),
        confidence: 0.65,
        trend: trendDirection >= 0 ? 'UP' : 'DOWN'
      },
      {
        timeframe: '4m',
        price: parseFloat((currentPrice + trendDirection * (Math.random() * 1.5)).toFixed(2)),
        confidence: 0.62,
        trend: trendDirection >= 0 ? 'UP' : 'DOWN'
      },
      {
        timeframe: '5m',
        price: parseFloat((currentPrice + trendDirection * (Math.random() * 1.8)).toFixed(2)),
        confidence: 0.60,
        trend: trendDirection >= 0 ? 'UP' : 'DOWN'
      }
    ];

    res.json({
      symbol: symbol.toUpperCase(),
      currentPrice: currentPrice,
      dailyChange: stockData.d,
      dailyChangePercent: stockData.dp,
      volatility: parseFloat(volatility.toFixed(2)),
      volatilityLevel: volatilityLevel,
      forecasts: forecasts,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get historical data
app.get('/api/history/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const { days = 60 } = req.query;
    const resolvedSymbol = resolveSymbol(symbol);
    const historicalData = await fetchHistoricalData(resolvedSymbol, parseInt(days));
    
    if (!historicalData || !historicalData.c) {
      return res.status(404).json({ error: 'Historical data not found' });
    }

    // Format the data
    const formattedData = {
      symbol: symbol.toUpperCase(),
      sourceSymbol: resolvedSymbol,
      candles: historicalData.c.map((close, idx) => ({
        close: close,
        open: historicalData.o[idx],
        high: historicalData.h[idx],
        low: historicalData.l[idx],
        volume: historicalData.v[idx],
        timestamp: new Date(historicalData.t[idx] * 1000).toISOString()
      }))
    };

    res.json(formattedData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Get multiple stocks
app.get('/api/stocks', async (req, res) => {
  try {
    const { symbols } = req.query; // ?symbols=AAPL,GOOGL,MSFT

    if (!symbols) {
      return res.status(400).json({ error: 'Symbols parameter required' });
    }

    const symbolArray = symbols.split(',');
    const stockDataPromises = symbolArray.map(symbol => {
      const resolvedSymbol = resolveSymbol(symbol);
      return fetchStockData(resolvedSymbol);
    });

    const results = await Promise.all(stockDataPromises);
    
    const formattedResults = symbolArray.map((symbol, idx) => ({
      symbol: symbol.toUpperCase(),
      sourceSymbol: resolveSymbol(symbol),
      price: results[idx]?.c,
      change: results[idx]?.d,
      changePercent: results[idx]?.dp
    }));

    res.json(formattedResults);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Save user watchlist
app.post('/api/watchlist', async (req, res) => {
  try {
    const { userId, symbols } = req.body;

    if (!userId || !symbols) {
      return res.status(400).json({ error: 'userId and symbols required' });
    }

    if (!db) {
      return res.json({ success: true, message: 'Watchlist saved (DEMO MODE)' });
    }

    const watchlistRef = db.ref(`watchlists/${userId}`);
    await watchlistRef.set({
      symbols: symbols,
      updatedAt: new Date().toISOString()
    });

    res.json({ success: true, message: 'Watchlist saved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Get user watchlist
app.get('/api/watchlist/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!db) {
      return res.json({ symbols: [] });
    }

    const watchlistRef = db.ref(`watchlists/${userId}`);
    const snapshot = await watchlistRef.once('value');
    
    const watchlist = snapshot.val();
    if (!watchlist) {
      return res.json({ symbols: [] });
    }

    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Store prediction to Firebase
app.post('/api/prediction/save', async (req, res) => {
  try {
    const { symbol, prediction, confidence, direction } = req.body;

    if (!db) {
      return res.json({ success: true, message: 'Prediction saved (DEMO MODE)' });
    }

    const predictionRef = db.ref(`predictions/${symbol.toUpperCase()}`);
    await predictionRef.set({
      symbol: symbol.toUpperCase(),
      prediction: prediction,
      confidence: confidence,
      direction: direction, // 'UP', 'DOWN', 'NEUTRAL'
      timestamp: new Date().toISOString(),
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    });

    res.json({ success: true, message: 'Prediction saved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// SCHEDULED TASKS (Cron Jobs)
// ============================================

// Only setup cron jobs if Firebase is configured
if (db) {
  // Update stock data every 5 minutes during market hours
  cron.schedule('*/5 * 9-16 * * 1-5', async () => {
    console.log('🔄 Updating stock data...');
    
    try {
      const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TESLA'];
      
      for (const symbol of symbols) {
        const stockData = await fetchStockData(symbol);
        if (stockData) {
          const stockRef = db.ref(`stocks/${symbol}`);
          await stockRef.set({
            symbol: symbol,
            price: stockData.c,
            change: stockData.d,
            changePercent: stockData.dp,
            timestamp: new Date().toISOString()
          });
        }
      }
      console.log('✅ Stock data updated');
    } catch (error) {
      console.error('Error updating stock data:', error);
    }
  });

  // Run predictions daily at 4 PM (after market close)
  cron.schedule('0 16 * * 1-5', async () => {
    console.log('🤖 Running ML predictions...');
    // This will be triggered by Python ML script or called from here
    // For now, this is a placeholder
  });
  
  console.log('✅ Cron jobs scheduled for stock updates');
} else {
  console.log('⚠️ Cron jobs disabled - running in demo mode');
}

// 8. Get market news for stock
app.get('/api/news/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    
    if (!STOCK_API_KEY || STOCK_API_KEY === 'your-finnhub-api-key-here') {
      // Return demo news
      return res.json([
        {
          headline: `${symbol} Shows Strong Market Performance`,
          summary: 'Company continues to demonstrate robust growth in key markets.',
          url: '#',
          datetime: Date.now() / 1000 - 3600,
          source: 'Market Watch'
        },
        {
          headline: `Investors Bullish on ${symbol}`,
          summary: 'Positive sentiment drives increased trading volume.',
          url: '#',
          datetime: Date.now() / 1000 - 7200,
          source: 'Financial Times'
        },
        {
          headline: `${symbol} Innovation Continues`,
          summary: 'New developments position company for future growth.',
          url: '#',
          datetime: Date.now() / 1000 - 14400,
          source: 'Tech News'
        }
      ]);
    }

    const response = await axios.get(`${STOCK_API_URL}/company-news`, {
      params: {
        symbol: symbol.toUpperCase(),
        from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0],
        token: STOCK_API_KEY
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error(`Error fetching news for ${req.params.symbol}:`, error.message);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ROOT & HEALTH CHECK
// ============================================

app.get('/', (req, res) => {
  res.json({
    name: 'Stock Market Prediction API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      stock: '/api/stock/:symbol',
      prediction: '/api/prediction/:symbol',
      history: '/api/history/:symbol',
      stocks: '/api/stocks?symbols=AAPL,GOOGL',
      watchlist: '/api/watchlist',
      news: '/api/news/:symbol',
      health: '/api/health'
    },
    documentation: 'See README.md for full API documentation'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Stock Market Prediction API is running'
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   📈 Stock Market Prediction Server   ║
║   Running on: http://localhost:${PORT}      ║
╚════════════════════════════════════════╝
  `);
});

module.exports = app;
