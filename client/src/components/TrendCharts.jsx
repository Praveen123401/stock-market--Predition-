// Trend Charts - Separate Up and Down Trends
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_URL = 'http://localhost:5000/api';

export default function TrendCharts() {
  const [upTrendStocks, setUpTrendStocks] = useState([]);
  const [downTrendStocks, setDownTrendStocks] = useState([]);
  const [upChartData, setUpChartData] = useState([]);
  const [downChartData, setDownChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  const allSymbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVIDIA'];

  useEffect(() => {
    fetchTrendData();
  }, []);

  const fetchTrendData = async () => {
    setLoading(true);
    try {
      // Fetch current data for all stocks
      const promises = allSymbols.map(symbol =>
        axios.get(`${API_URL}/stock/${symbol}`)
      );
      const responses = await Promise.all(promises);

      // Separate into up and down trends
      const up = [];
      const down = [];

      responses.forEach((response, index) => {
        const stock = response.data;
        if (stock.changePercent >= 0) {
          up.push({ symbol: allSymbols[index], data: stock });
        } else {
          down.push({ symbol: allSymbols[index], data: stock });
        }
      });

      setUpTrendStocks(up);
      setDownTrendStocks(down);

      // Fetch historical data for trending stocks
      if (up.length > 0) {
        await fetchHistoricalForTrend(up, setUpChartData);
      }
      if (down.length > 0) {
        await fetchHistoricalForTrend(down, setDownChartData);
      }
    } catch (error) {
      console.error('Error fetching trend data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistoricalForTrend = async (stocks, setData) => {
    try {
      const promises = stocks.map(stock =>
        axios.get(`${API_URL}/history/${stock.symbol}?days=30`)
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
          dataPoint[stocks[stockIndex].symbol] = price !== undefined ? Number(price.toFixed(2)) : null;
        });
        return dataPoint;
      });

      setData(chartData);
    } catch (error) {
      console.error('Error fetching historical data:', error);
    }
  };

  const colors = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B'];
  const downColors = ['#EF4444', '#DC2626', '#B91C1C', '#991B1B'];

  return (
    <div className="space-y-8">
      {/* Up Trend Chart */}
      <div className="bg-gray-800 p-6 rounded-lg border-2 border-green-500">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-green-400">📈 Trending Up</h2>
          <div className="text-sm text-gray-400">
            {upTrendStocks.length} stocks gaining
          </div>
        </div>

        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : upTrendStocks.length === 0 ? (
          <div className="h-96 flex items-center justify-center text-gray-400">
            No stocks trending up currently
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-3 mb-4">
              {upTrendStocks.map(stock => (
                <div key={stock.symbol} className="bg-green-900/30 px-4 py-2 rounded">
                  <span className="font-bold text-green-400">{stock.symbol}</span>
                  <span className="ml-2 text-green-300">
                    +{stock.data.changePercent?.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>

            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={upChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
                  labelStyle={{ color: '#F3F4F6' }}
                />
                <Legend />
                {upTrendStocks.map((stock, index) => (
                  <Line
                    key={stock.symbol}
                    type="monotone"
                    dataKey={stock.symbol}
                    stroke={colors[index % colors.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </>
        )}
      </div>

      {/* Down Trend Chart */}
      <div className="bg-gray-800 p-6 rounded-lg border-2 border-red-500">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-red-400">📉 Trending Down</h2>
          <div className="text-sm text-gray-400">
            {downTrendStocks.length} stocks declining
          </div>
        </div>

        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
          </div>
        ) : downTrendStocks.length === 0 ? (
          <div className="h-96 flex items-center justify-center text-gray-400">
            No stocks trending down currently
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-3 mb-4">
              {downTrendStocks.map(stock => (
                <div key={stock.symbol} className="bg-red-900/30 px-4 py-2 rounded">
                  <span className="font-bold text-red-400">{stock.symbol}</span>
                  <span className="ml-2 text-red-300">
                    {stock.data.changePercent?.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>

            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={downChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
                  labelStyle={{ color: '#F3F4F6' }}
                />
                <Legend />
                {downTrendStocks.map((stock, index) => (
                  <Line
                    key={stock.symbol}
                    type="monotone"
                    dataKey={stock.symbol}
                    stroke={downColors[index % downColors.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </>
        )}
      </div>
    </div>
  );
}
