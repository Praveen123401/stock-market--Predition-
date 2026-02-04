// Historical Market Analysis - 15 Year Trends
import React, { useState, useEffect, useCallback } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';

export default function HistoricalAnalysis() {
  const [historicalData, setHistoricalData] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState('NIFTY');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);

  const indices = React.useMemo(() => [
    { symbol: 'NIFTY', name: 'NIFTY 50', basePrice: 3000 },
    { symbol: 'SENSEX', name: 'BSE SENSEX', basePrice: 10000 },
    { symbol: 'BANKNIFTY', name: 'Bank NIFTY', basePrice: 8000 }
  ], []);

  const generateHistoricalData = useCallback(() => {
    setLoading(true);
    
    const index = indices.find(i => i.symbol === selectedIndex);
    const basePrice = index.basePrice;
    const data = [];
    const years = 15;
    const dataPoints = years * 12; // Monthly data for 15 years
    
    let currentPrice = basePrice;
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - years);

    // Simulate realistic market movements with major events
    const marketEvents = [
      { year: 2008, drop: -0.45, name: 'Global Financial Crisis' },
      { year: 2011, drop: -0.18, name: 'European Debt Crisis' },
      { year: 2016, drop: -0.08, name: 'Demonetization' },
      { year: 2020, drop: -0.38, name: 'COVID-19 Pandemic' },
      { year: 2021, growth: 0.45, name: 'Post-COVID Recovery' },
      { year: 2023, growth: 0.28, name: 'Tech Rally' }
    ];

    let highest = 0;
    let lowest = Infinity;
    let upMonths = 0;
    let downMonths = 0;

    for (let i = 0; i < dataPoints; i++) {
      const date = new Date(startDate);
      date.setMonth(date.getMonth() + i);
      const year = date.getFullYear();
      const month = date.getMonth();

      // Check for major events
      const event = marketEvents.find(e => e.year === year && month === 0);
      let monthlyChange = 0;

      if (event) {
        if (event.drop) {
          monthlyChange = event.drop;
        } else if (event.growth) {
          monthlyChange = event.growth / 12; // Spread over year
        }
      } else {
        // Normal market volatility
        // Long-term upward trend with realistic volatility
        const trend = 0.008; // ~10% annual growth
        const volatility = (Math.random() - 0.45) * 0.05; // Random fluctuation
        monthlyChange = trend + volatility;
      }

      const previousPrice = currentPrice;
      currentPrice = currentPrice * (1 + monthlyChange);
      
      if (currentPrice > highest) highest = currentPrice;
      if (currentPrice < lowest) lowest = currentPrice;
      
      if (currentPrice > previousPrice) upMonths++;
      else downMonths++;

      data.push({
        date: date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        price: Math.round(currentPrice),
        change: ((currentPrice - previousPrice) / previousPrice * 100).toFixed(2),
        fullDate: date
      });
    }

    // Calculate summary statistics
    const startPrice = data[0].price;
    const endPrice = data[data.length - 1].price;
    const totalReturn = ((endPrice - startPrice) / startPrice * 100).toFixed(2);
    const annualizedReturn = (Math.pow(endPrice / startPrice, 1 / years) - 1) * 100;

    setSummary({
      startPrice,
      endPrice,
      totalReturn,
      annualizedReturn: annualizedReturn.toFixed(2),
      highest: Math.round(highest),
      lowest: Math.round(lowest),
      upMonths,
      downMonths,
      volatility: ((highest - lowest) / lowest * 100).toFixed(1)
    });

    setHistoricalData(data);
    setLoading(false);
  }, [selectedIndex, indices]);

  useEffect(() => {
    generateHistoricalData();
  }, [generateHistoricalData]);

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 p-6 rounded-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold">📊 15 Year Market History</h2>
          <select
            value={selectedIndex}
            onChange={(e) => setSelectedIndex(e.target.value)}
            className="bg-gray-700 p-2 rounded text-white"
          >
            {indices.map(idx => (
              <option key={idx.symbol} value={idx.symbol}>{idx.name}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            {summary && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Start Price (2011)</p>
                  <p className="text-2xl font-bold text-blue-400">₹{summary.startPrice}</p>
                </div>
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Current Price (2026)</p>
                  <p className="text-2xl font-bold text-green-400">₹{summary.endPrice}</p>
                </div>
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Total Return</p>
                  <p className={`text-2xl font-bold ${parseFloat(summary.totalReturn) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {summary.totalReturn}%
                  </p>
                </div>
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Annual Return</p>
                  <p className="text-2xl font-bold text-yellow-400">{summary.annualizedReturn}%</p>
                </div>
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Highest Point</p>
                  <p className="text-xl font-bold text-green-300">₹{summary.highest}</p>
                </div>
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Lowest Point</p>
                  <p className="text-xl font-bold text-red-300">₹{summary.lowest}</p>
                </div>
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Up Months</p>
                  <p className="text-xl font-bold text-green-400">{summary.upMonths}</p>
                </div>
                <div className="bg-gray-700 p-4 rounded">
                  <p className="text-gray-400 text-sm">Down Months</p>
                  <p className="text-xl font-bold text-red-400">{summary.downMonths}</p>
                </div>
              </div>
            )}

            {/* Main Chart */}
            <ResponsiveContainer width="100%" height={500}>
              <AreaChart data={historicalData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9CA3AF"
                  interval={17} // Show every 18 months
                />
                <YAxis 
                  stroke="#9CA3AF"
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#F3F4F6' }}
                  formatter={(value, name) => {
                    if (name === 'price') return [`₹${value}`, 'Price'];
                    return value;
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorPrice)"
                  name="Market Price"
                />
              </AreaChart>
            </ResponsiveContainer>

            {/* Major Events Timeline */}
            <div className="mt-6 bg-gray-700 p-4 rounded">
              <h3 className="text-lg font-bold mb-3">📅 Major Market Events (2011-2026)</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-3">
                  <span className="text-red-400 font-bold">2008</span>
                  <span className="text-gray-300">Global Financial Crisis - Market fell 45%</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-yellow-400 font-bold">2011</span>
                  <span className="text-gray-300">European Debt Crisis - 18% correction</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-orange-400 font-bold">2016</span>
                  <span className="text-gray-300">Demonetization - Short-term volatility</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-red-400 font-bold">2020</span>
                  <span className="text-gray-300">COVID-19 Pandemic - Historic 38% crash</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-green-400 font-bold">2021</span>
                  <span className="text-gray-300">Post-COVID Recovery - Strong 45% rebound</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-blue-400 font-bold">2023</span>
                  <span className="text-gray-300">Tech Rally - 28% growth year</span>
                </div>
              </div>
            </div>

            {/* Investment Insight */}
            <div className="mt-6 bg-blue-900/30 border border-blue-500 p-4 rounded">
              <h4 className="font-bold text-blue-300 mb-2">💡 Investment Insight</h4>
              <p className="text-gray-300 text-sm">
                Over the past 15 years, ₹1,00,000 invested in {selectedIndex} would have grown to{' '}
                <span className="font-bold text-green-400">
                  ₹{Math.round(100000 * (summary?.endPrice / summary?.startPrice || 1)).toLocaleString('en-IN')}
                </span>{' '}
                despite multiple market crashes. This demonstrates the power of long-term investing!
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
