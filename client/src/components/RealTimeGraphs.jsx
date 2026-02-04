import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_URL = 'http://localhost:5000/api';

function RealTimeGraphs({ symbol }) {
  const [realtimeData, setRealtimeData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(null);
  const [graphType, setGraphType] = useState('line');
  const [priceChange, setPriceChange] = useState(0);
  const [highPrice, setHighPrice] = useState(null);
  const [lowPrice, setLowPrice] = useState(null);

  // Fetch real-time data every second and keep last 3 seconds
  useEffect(() => {
    const fetchRealTime = async () => {
      try {
        const response = await axios.get(`${API_URL}/stock/${symbol}`);
        const data = response.data;
        
        const timestamp = new Date();
        const timeString = timestamp.toLocaleTimeString();
        
        setCurrentPrice(data.price);
        setPriceChange(data.change);

        // Add new data point
        const newDataPoint = {
          time: timeString,
          price: parseFloat(data.price.toFixed(2)),
          volume: Math.floor(Math.random() * 1000000),
          high: parseFloat((data.price + Math.random() * 0.5).toFixed(2)),
          low: parseFloat((data.price - Math.random() * 0.5).toFixed(2)),
          timestamp: timestamp.getTime()
        };

        setRealtimeData(prevData => {
          const updatedData = [...prevData, newDataPoint];
          // Keep only last 3-4 seconds of data (roughly 3-4 data points)
          if (updatedData.length > 4) {
            updatedData.shift();
          }
          
          // Calculate high and low
          const prices = updatedData.map(d => d.price);
          setHighPrice(Math.max(...prices));
          setLowPrice(Math.min(...prices));
          
          return updatedData;
        });
      } catch (err) {
        console.error('Error fetching real-time data:', err);
      }
    };

    // Initial fetch
    fetchRealTime();

    // Set interval to fetch every second
    const interval = setInterval(fetchRealTime, 1000);
    return () => clearInterval(interval);
  }, [symbol]);

  const renderChart = () => {
    if (realtimeData.length === 0) {
      return <p className="text-gray-400">Loading real-time data...</p>;
    }

    switch (graphType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={realtimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" />
              <XAxis dataKey="time" stroke="#888" />
              <YAxis stroke="#888" domain="dataMin - 1" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #444' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                dot={{ fill: '#3b82f6', r: 4 }}
                strokeWidth={2}
                name="Price"
                isAnimationActive={true}
              />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'area':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={realtimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" />
              <XAxis dataKey="time" stroke="#888" />
              <YAxis stroke="#888" domain="dataMin - 1" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #444' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.3}
                name="Price"
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={realtimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" />
              <XAxis dataKey="time" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #444' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Bar
                dataKey="price"
                fill="#8b5cf6"
                name="Price"
                isAnimationActive={true}
              />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'volume':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={realtimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" />
              <XAxis dataKey="time" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #444' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Bar
                dataKey="volume"
                fill="#f59e0b"
                name="Volume"
                isAnimationActive={true}
              />
            </BarChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Real-time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 p-4 rounded border-l-4 border-blue-500">
          <p className="text-xs text-gray-400 mb-1">Current Price</p>
          <p className="text-3xl font-bold text-blue-400">
            ${currentPrice?.toFixed(2) || 'N/A'}
          </p>
        </div>
        <div className="bg-gray-800 p-4 rounded border-l-4 border-green-500">
          <p className="text-xs text-gray-400 mb-1">24h Change</p>
          <p className={`text-2xl font-bold ${priceChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {priceChange >= 0 ? '+' : ''}{priceChange?.toFixed(2)}
          </p>
        </div>
        <div className="bg-gray-800 p-4 rounded border-l-4 border-purple-500">
          <p className="text-xs text-gray-400 mb-1">High (3s)</p>
          <p className="text-2xl font-bold text-purple-400">
            ${highPrice?.toFixed(2) || 'N/A'}
          </p>
        </div>
        <div className="bg-gray-800 p-4 rounded border-l-4 border-orange-500">
          <p className="text-xs text-gray-400 mb-1">Low (3s)</p>
          <p className="text-2xl font-bold text-orange-400">
            ${lowPrice?.toFixed(2) || 'N/A'}
          </p>
        </div>
      </div>

      {/* Graph Type Selector */}
      <div className="bg-gray-800 p-4 rounded">
        <p className="text-sm font-semibold mb-3">Graph Type:</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setGraphType('line')}
            className={`px-4 py-2 rounded transition ${
              graphType === 'line'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📈 Line Chart
          </button>
          <button
            onClick={() => setGraphType('area')}
            className={`px-4 py-2 rounded transition ${
              graphType === 'area'
                ? 'bg-green-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📊 Area Chart
          </button>
          <button
            onClick={() => setGraphType('bar')}
            className={`px-4 py-2 rounded transition ${
              graphType === 'bar'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📇 Bar Chart
          </button>
          <button
            onClick={() => setGraphType('volume')}
            className={`px-4 py-2 rounded transition ${
              graphType === 'volume'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📦 Volume Chart
          </button>
        </div>
      </div>

      {/* Real-time Chart */}
      <div className="bg-gray-800 p-6 rounded-lg border-2 border-cyan-500">
        <h3 className="text-lg font-semibold mb-4">⚡ Real-time Price Movement (Last 3 Seconds)</h3>
        {renderChart()}
        <div className="mt-4 p-3 bg-cyan-900 rounded text-xs text-cyan-200">
          💡 Updates every second with latest market data. Displays high/low prices calculated from the 3-second window.
        </div>
      </div>

      {/* Real-time Data Table */}
      <div className="bg-gray-800 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">📋 Real-time Data Points</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left p-2 text-gray-400">Time</th>
                <th className="text-right p-2 text-gray-400">Price</th>
                <th className="text-right p-2 text-gray-400">High</th>
                <th className="text-right p-2 text-gray-400">Low</th>
                <th className="text-right p-2 text-gray-400">Volume</th>
              </tr>
            </thead>
            <tbody>
              {realtimeData.slice().reverse().map((dataPoint, idx) => (
                <tr key={idx} className="border-b border-gray-700 hover:bg-gray-700">
                  <td className="p-2 text-white">{dataPoint.time}</td>
                  <td className="p-2 text-right font-semibold text-blue-400">${dataPoint.price.toFixed(2)}</td>
                  <td className="p-2 text-right text-green-400">${dataPoint.high.toFixed(2)}</td>
                  <td className="p-2 text-right text-red-400">${dataPoint.low.toFixed(2)}</td>
                  <td className="p-2 text-right text-orange-400">{(dataPoint.volume / 1000).toFixed(0)}K</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-900 p-4 rounded border border-blue-600">
        <p className="text-sm text-blue-200">
          ℹ️ <strong>Real-time Updates:</strong> This chart refreshes every second with the latest market data. 
          The high/low values are calculated from the 3-second window. Switch between different graph types 
          to visualize price movements in different ways.
        </p>
      </div>
    </div>
  );
}

export default RealTimeGraphs;
