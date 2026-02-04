import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import VolatilityForecast from './VolatilityForecast';
import RealTimeGraphs from './RealTimeGraphs';

const API_URL = 'http://localhost:5000/api';

function Dashboard() {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [currentStockData, setCurrentStockData] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Fetch stock data on component mount
  useEffect(() => {
    const fetchStockData = async () => {
      try {
        const response = await axios.get(`${API_URL}/stock/${selectedStock}`);
        const data = response.data;
        setCurrentStockData(data);
        setLastUpdate(new Date());
        setError(null);
        return data;
      } catch (err) {
        setError(`Error fetching ${selectedStock}: ${err.message}`);
        console.error(err);
        return null;
      }
    };

    const fetchPrediction = async () => {
      try {
        const response = await axios.get(`${API_URL}/prediction/${selectedStock}`);
        setPrediction(response.data);
      } catch (err) {
        console.error('Error fetching prediction:', err);
        setPrediction(null);
      }
    };

    const fetchHistoricalData = async () => {
      try {
        const response = await axios.get(`${API_URL}/history/${selectedStock}?days=30`);
        const candles = response.data.candles;
        const formattedData = candles.map(candle => ({
          time: new Date(candle.timestamp).toLocaleDateString(),
          close: parseFloat(candle.close.toFixed(2)),
          open: parseFloat(candle.open.toFixed(2)),
          high: parseFloat(candle.high.toFixed(2)),
          low: parseFloat(candle.low.toFixed(2))
        }));
        setHistoricalData(formattedData);
      } catch (err) {
        console.error('Error fetching historical data:', err);
      }
    };

    fetchStockData();
    fetchPrediction();
    fetchHistoricalData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchStockData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [selectedStock]);

  const handleStockChange = (e) => {
    setSelectedStock(e.target.value);
  };

  const getPredictionColor = () => {
    if (!prediction) return 'gray';
    return prediction.direction === 'UP' ? 'green' : 'red';
  };

  const getPredictionEmoji = () => {
    if (!prediction) return '❓';
    return prediction.direction === 'UP' ? '📈' : '📉';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-black text-white p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-2">📈 Stock Market Prediction Dashboard</h1>
        <p className="text-gray-300">Real-time analysis with AI-powered predictions & volatility forecasting</p>
      </header>

      {error && (
        <div className="bg-red-500 p-4 rounded-lg mb-4">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        {/* Stock Selector */}
        <div className="bg-gray-800 p-6 rounded-lg">
          <label className="block text-sm font-semibold mb-2">Select Stock</label>
          <select
            value={selectedStock}
            onChange={handleStockChange}
            className="w-full bg-gray-700 p-2 rounded text-white"
          >
            <option>AAPL</option>
            <option>GOOGL</option>
            <option>MSFT</option>
            <option>AMZN</option>
            <option>TSLA</option>
            <option>META</option>
            <option>NVIDIA</option>
            <option>NIFTY</option>
            <option>GOLD</option>
            <option>BANK</option>
            <option>OIL</option>
          </select>
          <p className="text-xs text-gray-400 mt-2">
            Last update: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>

        {/* Current Price Card */}
        <div className="bg-gray-800 p-6 rounded-lg border-2 border-blue-500">
          <h3 className="text-lg font-semibold mb-2">💰 Current Price</h3>
          {currentStockData ? (
            <>
              <p className="text-3xl font-bold text-blue-400">
                ${currentStockData.price?.toFixed(2)}
              </p>
              <p className={`text-sm mt-2 ${currentStockData.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {currentStockData.change >= 0 ? '↑' : '↓'} ${Math.abs(currentStockData.change)?.toFixed(2)} ({currentStockData.changePercent?.toFixed(2)}%)
              </p>
            </>
          ) : (
            <p className="text-gray-400">Loading...</p>
          )}
        </div>

        {/* Prediction Card */}
        <div className={`bg-gray-800 p-6 rounded-lg border-2 border-${getPredictionColor()}-500`}>
          <h3 className="text-lg font-semibold mb-4">
            {getPredictionEmoji()} Prediction
          </h3>
          {prediction ? (
            <>
              <p className={`text-3xl font-bold mb-2 text-${getPredictionColor()}-400`}>
                {prediction.direction}
              </p>
              <p className="text-gray-400">
                Confidence: <span className="text-white font-semibold">{(prediction.confidence * 100).toFixed(1)}%</span>
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Valid for 24 hours
              </p>
            </>
          ) : (
            <p className="text-gray-400">Loading prediction...</p>
          )}
        </div>

        {/* Technical Indicators */}
        {prediction && prediction.technical_indicators && (
          <>
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">📊 Indicators</h3>
              <div className="space-y-2 text-sm">
                <div>
                  RSI: <span className="float-right font-semibold">{prediction.technical_indicators.rsi_14?.toFixed(2)}</span>
                </div>
                <div>
                  SMA-20: <span className="float-right font-semibold">${prediction.technical_indicators.sma_20?.toFixed(2)}</span>
                </div>
                <div>
                  EMA-20: <span className="float-right font-semibold">${prediction.technical_indicators.ema_20?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">📈 MACD</h3>
              <div className="space-y-2 text-sm">
                <div>
                  MACD: <span className="float-right font-semibold">{prediction.technical_indicators.macd?.macd?.toFixed(4)}</span>
                </div>
                <div>
                  Signal: <span className="float-right font-semibold">{prediction.technical_indicators.macd?.signal?.toFixed(4)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Chart */}
      <div className="bg-gray-800 p-6 rounded-lg mb-8">
        <h2 className="text-2xl font-bold mb-4">Price History (30 Days)</h2>
        {historicalData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" />
              <XAxis dataKey="time" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #444' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="close"
                stroke="#3b82f6"
                dot={false}
                strokeWidth={2}
                name="Close Price"
              />
              <Line
                type="monotone"
                dataKey="open"
                stroke="#10b981"
                dot={false}
                strokeWidth={1}
                name="Open Price"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-400">Loading chart data...</p>
        )}
      </div>

      {/* Volatility and Short-term Forecast Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Volatility & Short-term Forecasting</h2>
        <VolatilityForecast symbol={selectedStock} />
      </div>

      {/* Real-time Graphs Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Real-time Market Data & Analysis</h2>
        <RealTimeGraphs symbol={selectedStock} />
      </div>

      {/* Info Card */}
      <div className="bg-gray-800 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">📚 How It Works</h3>
        <ul className="text-gray-300 space-y-2 text-sm">
          <li>✅ Real-time stock data from Finnhub API</li>
          <li>✅ Machine Learning models (Random Forest + Logistic Regression)</li>
          <li>✅ Technical indicators (RSI, SMA, EMA, MACD)</li>
          <li>✅ Predictions updated every 24 hours</li>
          <li>✅ Firebase real-time database for fast data access</li>
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
