"""
Stock Prediction Models - Simple Training Script
This script shows how to train the ML models from scratch
"""

import sys
sys.path.append('.')

from stock_predictor import StockPredictionModel, TrendAnalyzer
import numpy as np

# Create dummy training data (in real use, fetch from API)
def create_dummy_data():
    """Create sample stock prices for demonstration"""
    np.random.seed(42)
    base_price = 100
    prices = []
    
    for i in range(120):  # 120 days of data
        change = np.random.normal(0, 2)
        base_price += change
        prices.append(max(base_price, 50))  # Ensure positive prices
    
    return prices

# Initialize and train
print("🤖 Training Stock Prediction Models...\n")

model = StockPredictionModel()
analyzer = TrendAnalyzer()

# Get dummy data
prices = create_dummy_data()
print(f"📊 Using {len(prices)} days of sample data")

# Prepare training data
X, y = model.prepare_data([{'close': p} for p in prices], lookback=60)
print(f"✅ Prepared {len(X)} training samples\n")

# Train models
print("🚀 Training Random Forest...")
rf_accuracy = model.train_random_forest(X, y)

print("\n🚀 Training Logistic Regression...")
lr_accuracy = model.train_logistic_regression(X, y)

# Make prediction
print(f"\n📈 Making sample prediction...")
prediction = model.predict(prices[-60:])
print(f"Direction: {prediction['direction']}")
print(f"Confidence: {prediction['confidence']:.1%}")

# Technical analysis
prices_array = np.array(prices)
sma = analyzer.calculate_sma(prices_array)
ema = analyzer.calculate_ema(prices_array)
rsi = analyzer.calculate_rsi(prices_array)
macd = analyzer.calculate_macd(prices_array)

print(f"\n📊 Technical Indicators:")
print(f"SMA-20: ${sma:.2f}")
print(f"EMA-20: ${ema:.2f}")
print(f"RSI-14: {rsi:.2f}")
print(f"MACD: {macd['macd']:.4f}")

# Save models
print(f"\n💾 Saving models...")
model.save_model('sample_model')

print("\n✅ Training complete! Models saved.")
print("Next: Run prediction_engine.py to get real predictions")
