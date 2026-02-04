# ============================================
# REAL-TIME ML PREDICTION RUNNER
# ============================================
# This script continuously fetches stock data and makes predictions
# Run this as a background service

import sys
import json
import requests
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import time

# Optional Firebase import
try:
    import firebase_admin  # type: ignore
    from firebase_admin import credentials, db  # type: ignore
    FIREBASE_AVAILABLE = True
except ImportError:
    print("⚠️ Firebase Admin SDK not installed. Running without Firebase.")
    print("   To enable: pip install firebase-admin")
    FIREBASE_AVAILABLE = False

from stock_predictor import StockPredictionModel, TrendAnalyzer

# ============================================
# CONFIGURATION
# ============================================

STOCK_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVIDIA']
BACKEND_URL = 'http://localhost:5000/api'
UPDATE_INTERVAL = 3600  # 1 hour in seconds
FIREBASE_CONFIG = 'firebase-config.json'

# Initialize Firebase (optional)
if FIREBASE_AVAILABLE:
    try:
        cred = credentials.Certificate(FIREBASE_CONFIG)
        firebase_admin.initialize_app(cred, {
            'databaseURL': 'https://your-project.firebaseio.com'
        })
        print("✅ Firebase connected")
    except Exception as e:
        print(f"⚠️ Firebase not configured: {e}")
        FIREBASE_AVAILABLE = False
else:
    print("ℹ️ Running without Firebase - predictions will not be persisted")

# Initialize ML Model
model = StockPredictionModel()
analyzer = TrendAnalyzer()

print("🚀 Stock Prediction Engine Started")
print(f"📊 Monitoring symbols: {', '.join(STOCK_SYMBOLS)}")


def fetch_stock_history(symbol, days=60):
    """Fetch historical stock data"""
    try:
        response = requests.get(f'{BACKEND_URL}/history/{symbol}?days={days}')
        if response.status_code == 200:
            data = response.json()
            return [candle['close'] for candle in data['candles']]
        else:
            print(f"⚠️ Error fetching {symbol}: {response.status_code}")
            return None
    except Exception as e:
        print(f"❌ Error: {e}")
        return None


def make_prediction(symbol):
    """Generate prediction for a stock symbol"""
    try:
        print(f"\n🔄 Analyzing {symbol}...")
        
        # Fetch historical data
        prices = fetch_stock_history(symbol)
        if prices is None or len(prices) < 60:
            print(f"⚠️ Insufficient data for {symbol}")
            return None
        
        # Train model (in production, use pre-trained model)
        X, y = model.prepare_data(
            [{'close': p} for p in prices],
            lookback=60
        )
        
        if len(X) < 2:
            print(f"⚠️ Not enough training data for {symbol}")
            return None
        
        # Train models
        model.train_random_forest(X, y)
        model.train_logistic_regression(X, y)
        
        # Make prediction
        prediction = model.predict(prices[-60:])
        
        # Calculate technical indicators
        prices_array = np.array(prices)
        sma = analyzer.calculate_sma(prices_array)
        ema = analyzer.calculate_ema(prices_array)
        rsi = analyzer.calculate_rsi(prices_array)
        macd_data = analyzer.calculate_macd(prices_array)
        
        # Combine all data
        full_prediction = {
            'symbol': symbol,
            'direction': prediction['direction'],
            'confidence': prediction['confidence'],
            'current_price': float(prices[-1]),
            'technical_indicators': {
                'sma_20': float(sma),
                'ema_20': float(ema),
                'rsi_14': float(rsi),
                'macd': macd_data
            },
            'timestamp': datetime.now().isoformat(),
            'valid_until': (datetime.now() + timedelta(hours=24)).isoformat()
        }
        
        print(f"✅ {symbol}: {prediction['direction']} (Confidence: {prediction['confidence']:.1%})")
        print(f"   📊 RSI: {rsi:.2f}, SMA: {sma:.2f}")
        
        return full_prediction
        
    except Exception as e:
        print(f"❌ Error predicting {symbol}: {e}")
        return None


def save_prediction(prediction_data):
    """Save prediction to backend"""
    try:
        response = requests.post(
            f'{BACKEND_URL}/prediction/save',
            json={
                'symbol': prediction_data['symbol'],
                'prediction': prediction_data,
                'confidence': prediction_data['confidence'],
                'direction': prediction_data['direction']
            }
        )
        if response.status_code == 200:
            print(f"💾 Saved to database")
        else:
            print(f"⚠️ Failed to save: {response.status_code}")
    except Exception as e:
        print(f"❌ Error saving prediction: {e}")


def run_predictions():
    """Run predictions for all symbols"""
    print(f"\n{'='*50}")
    print(f"🤖 Running predictions at {datetime.now()}")
    print(f"{'='*50}")
    
    for symbol in STOCK_SYMBOLS:
        prediction = make_prediction(symbol)
        if prediction:
            save_prediction(prediction)
        time.sleep(2)  # Avoid rate limiting


def main():
    """Main loop"""
    print("\n📈 Stock Market Prediction Engine Active")
    print(f"⏰ Update interval: {UPDATE_INTERVAL}s")
    print("Press Ctrl+C to stop\n")
    
    # Run first prediction immediately
    run_predictions()
    
    # Continue running at intervals
    while True:
        try:
            time.sleep(UPDATE_INTERVAL)
            run_predictions()
        except KeyboardInterrupt:
            print("\n\n👋 Shutting down...")
            break
        except Exception as e:
            print(f"❌ Error in main loop: {e}")
            time.sleep(60)


if __name__ == "__main__":
    main()
