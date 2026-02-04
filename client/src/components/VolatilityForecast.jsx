import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function VolatilityForecast({ symbol }) {
  const [volatilityData, setVolatilityData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVolatilityData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchVolatilityData, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol]);

  const fetchVolatilityData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/volatility/${symbol}`);
      setVolatilityData(response.data);
      setError(null);
    } catch (err) {
      setError(`Error fetching volatility data: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getVolatilityColor = (level) => {
    switch (level) {
      case 'Low':
        return 'text-green-400';
      case 'Moderate':
        return 'text-yellow-400';
      case 'High':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getVolatilityBgColor = (level) => {
    switch (level) {
      case 'Low':
        return 'bg-green-900';
      case 'Moderate':
        return 'bg-yellow-900';
      case 'High':
        return 'bg-red-900';
      default:
        return 'bg-gray-900';
    }
  };

  const getTrendIcon = (trend) => {
    return trend === 'UP' ? '📈' : '📉';
  };

  if (loading && !volatilityData) {
    return <div className="text-gray-400">Loading volatility data...</div>;
  }

  if (error) {
    return <div className="text-red-400 text-sm">{error}</div>;
  }

  if (!volatilityData) {
    return <div className="text-gray-400">No volatility data available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Volatility Section */}
      <div className={`${getVolatilityBgColor(volatilityData.volatilityLevel)} p-6 rounded-lg border-2 border-purple-500`}>
        <h3 className="text-lg font-semibold mb-4">⚡ Current Volatility</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-300 mb-1">Volatility Level</p>
            <p className={`text-3xl font-bold ${getVolatilityColor(volatilityData.volatilityLevel)}`}>
              {volatilityData.volatilityLevel}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-300 mb-1">Volatility %</p>
            <p className="text-3xl font-bold text-purple-300">
              {volatilityData.volatility.toFixed(2)}%
            </p>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-300">
          <p>Daily Change: <span className={volatilityData.dailyChange >= 0 ? 'text-green-400' : 'text-red-400'}>
            {volatilityData.dailyChange >= 0 ? '+' : ''}{volatilityData.dailyChange.toFixed(2)} ({volatilityData.dailyChangePercent.toFixed(2)}%)
          </span></p>
        </div>
      </div>

      {/* Short-term Forecasting Section */}
      <div className="bg-gray-800 p-6 rounded-lg border-2 border-cyan-500">
        <h3 className="text-lg font-semibold mb-4">🎯 1-5 Minute Forecasts</h3>
        <div className="space-y-3">
          {volatilityData.forecasts && volatilityData.forecasts.map((forecast, idx) => (
            <div key={idx} className="bg-gray-700 p-4 rounded flex items-center justify-between hover:bg-gray-600 transition">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getTrendIcon(forecast.trend)}</span>
                  <div>
                    <p className="font-semibold text-white">{forecast.timeframe}</p>
                    <p className="text-xs text-gray-400">Confidence: {(forecast.confidence * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-cyan-400">
                  ${forecast.price.toFixed(2)}
                </p>
                <p className={`text-xs ${forecast.trend === 'UP' ? 'text-green-400' : 'text-red-400'}`}>
                  {forecast.trend}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-blue-900 rounded text-xs text-blue-200">
          💡 Tip: Short-term forecasts are generated based on current price momentum and volatility patterns.
          Use in combination with technical analysis for best results.
        </div>
      </div>

      {/* Current Rate Card */}
      <div className="bg-gray-800 p-4 rounded border border-gray-600">
        <p className="text-xs text-gray-400 mb-1">Current Rate</p>
        <p className="text-2xl font-bold text-blue-400">
          ${volatilityData.currentPrice.toFixed(2)}
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Last updated: {new Date(volatilityData.timestamp).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

export default VolatilityForecast;
