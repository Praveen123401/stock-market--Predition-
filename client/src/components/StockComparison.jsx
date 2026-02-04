// Stock Comparison Component
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_URL = 'http://localhost:5000/api';

const availableStocks = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVIDIA', 'NIFTY', 'GOLD', 'BANK', 'OIL'];

export default function StockComparison() {
  const [stocks, setStocks] = useState(availableStocks);
  const [comparisonData, setComparisonData] = useState([]);
  const [loading, setLoading] = useState(false);

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  useEffect(() => {
    const fetchComparisonData = async () => {
      setLoading(true);
      try {
        const promises = stocks.map(symbol =>
          axios.get(`${API_URL}/history/${symbol}`)
        );
        const responses = await Promise.all(promises);
        
        const baseCandles = responses[0]?.data?.candles || [];
        const chartData = baseCandles.map((candle, index) => {
          const dataPoint = {
            date: new Date(candle.timestamp).toLocaleDateString()
          };
          responses.forEach((response, stockIndex) => {
            const candles = response?.data?.candles || [];
            const price = candles[index]?.close;
            dataPoint[stocks[stockIndex]] = price !== undefined ? Number(price.toFixed(2)) : null;
          });
          return dataPoint;
        });
        
        setComparisonData(chartData);
      } catch (error) {
        console.error('Error fetching comparison data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchComparisonData();
  }, [stocks]);

  const toggleStock = (symbol) => {
    setStocks(prev =>
      prev.includes(symbol)
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-1">📊 Stock Comparison</h2>
      <p className="text-sm text-gray-400 mb-4">All available shares • Latest history till today</p>
      
      <div className="mb-4 flex flex-wrap gap-2">
        {availableStocks.map(symbol => (
          <button
            key={symbol}
            onClick={() => toggleStock(symbol)}
            className={`px-4 py-2 rounded ${
              stocks.includes(symbol)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300'
            }`}
          >
            {symbol}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-96 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
              labelStyle={{ color: '#F3F4F6' }}
            />
            <Legend />
            {stocks.map((symbol, index) => (
              <Line
                key={symbol}
                type="monotone"
                dataKey={symbol}
                stroke={colors[index]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
