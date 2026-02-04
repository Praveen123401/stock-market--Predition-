# ============================================
# MACHINE LEARNING MODELS FOR STOCK PREDICTION
# ============================================
# This file contains multiple ML models for predicting stock trends

import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
import joblib
import json
from datetime import datetime, timedelta

class StockPredictionModel:
    """
    Main class for stock prediction using multiple ML models
    """
    
    def __init__(self):
        self.scaler = MinMaxScaler(feature_range=(0, 1))
        self.rf_model = None
        self.lr_model = None
        
    def prepare_data(self, historical_data, lookback=60):
        """
        Prepare data for ML models
        
        Args:
            historical_data: List of price data points
            lookback: Number of days to look back
            
        Returns:
            X, y: Training features and labels
        """
        prices = np.array([d['close'] for d in historical_data]).reshape(-1, 1)
        prices = self.scaler.fit_transform(prices)
        
        X, y = [], []
        for i in range(len(prices) - lookback):
            X.append(prices[i:i+lookback].flatten())
            # Label: 1 if price goes up, 0 if goes down
            y.append(1 if prices[i+lookback][0] > prices[i+lookback-1][0] else 0)
        
        return np.array(X), np.array(y)
    
    def train_random_forest(self, X, y):
        """Train Random Forest classifier"""
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
        
        self.rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.rf_model.fit(X_train, y_train)
        
        accuracy = self.rf_model.score(X_test, y_test)
        print(f"Random Forest Accuracy: {accuracy:.2%}")
        return accuracy
    
    def train_logistic_regression(self, X, y):
        """Train Logistic Regression model"""
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
        
        self.lr_model = LogisticRegression(random_state=42, max_iter=1000)
        self.lr_model.fit(X_train, y_train)
        
        accuracy = self.lr_model.score(X_test, y_test)
        print(f"Logistic Regression Accuracy: {accuracy:.2%}")
        return accuracy
    
    def predict(self, recent_prices):
        """
        Make predictions using ensemble of models
        
        Args:
            recent_prices: Last 60 days of prices
            
        Returns:
            dict with prediction and confidence
        """
        recent_prices = np.array(recent_prices).reshape(-1, 1)
        recent_prices = self.scaler.transform(recent_prices)
        X = recent_prices.flatten().reshape(1, -1)
        
        # Get predictions from both models
        rf_pred = self.rf_model.predict(X)[0]
        rf_proba = self.rf_model.predict_proba(X)[0]
        
        lr_pred = self.lr_model.predict(X)[0]
        lr_proba = self.lr_model.predict_proba(X)[0]
        
        # Ensemble: average confidence
        confidence = (rf_proba[rf_pred] + lr_proba[lr_pred]) / 2
        
        # Final prediction
        final_pred = 1 if (rf_pred + lr_pred) >= 1 else 0
        direction = "UP" if final_pred == 1 else "DOWN"
        
        return {
            "direction": direction,
            "confidence": float(confidence),
            "timestamp": datetime.now().isoformat(),
            "valid_until": (datetime.now() + timedelta(hours=24)).isoformat()
        }
    
    def save_model(self, model_name='stock_model'):
        """Save trained models"""
        joblib.dump(self.rf_model, f'{model_name}_rf.pkl')
        joblib.dump(self.lr_model, f'{model_name}_lr.pkl')
        joblib.dump(self.scaler, f'{model_name}_scaler.pkl')
        print(f"✅ Models saved as {model_name}_*.pkl")
    
    def load_model(self, model_name='stock_model'):
        """Load pre-trained models"""
        self.rf_model = joblib.load(f'{model_name}_rf.pkl')
        self.lr_model = joblib.load(f'{model_name}_lr.pkl')
        self.scaler = joblib.load(f'{model_name}_scaler.pkl')
        print(f"✅ Models loaded from {model_name}_*.pkl")


class TrendAnalyzer:
    """
    Additional trend analysis tools
    """
    
    @staticmethod
    def calculate_sma(prices, period=20):
        """Simple Moving Average"""
        return np.mean(prices[-period:])
    
    @staticmethod
    def calculate_ema(prices, period=20):
        """Exponential Moving Average"""
        ema = prices.copy()
        weight = 2.0 / (period + 1)
        for i in range(1, len(prices)):
            ema[i] = prices[i] * weight + ema[i-1] * (1 - weight)
        return ema[-1]
    
    @staticmethod
    def calculate_rsi(prices, period=14):
        """Relative Strength Index"""
        deltas = np.diff(prices)
        gains = np.where(deltas > 0, deltas, 0)
        losses = np.where(deltas < 0, -deltas, 0)
        
        avg_gain = np.mean(gains[-period:])
        avg_loss = np.mean(losses[-period:])
        
        rs = avg_gain / avg_loss if avg_loss > 0 else 0
        rsi = 100 - (100 / (1 + rs))
        return rsi
    
    @staticmethod
    def calculate_macd(prices, fast=12, slow=26, signal=9):
        """Moving Average Convergence Divergence"""
        ema_fast = pd.Series(prices).ewm(span=fast).mean()
        ema_slow = pd.Series(prices).ewm(span=slow).mean()
        macd = ema_fast - ema_slow
        signal_line = macd.ewm(span=signal).mean()
        histogram = macd - signal_line
        
        return {
            'macd': float(macd.iloc[-1]),
            'signal': float(signal_line.iloc[-1]),
            'histogram': float(histogram.iloc[-1])
        }


# Example usage
if __name__ == "__main__":
    print("🤖 Stock Prediction ML Models Loaded")
    print("Use StockPredictionModel for main predictions")
    print("Use TrendAnalyzer for technical indicators")
