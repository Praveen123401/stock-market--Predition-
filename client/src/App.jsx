import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import StockComparison from './components/StockComparison';
import Watchlist from './components/Watchlist';
import TrendCharts from './components/TrendCharts';
import HistoricalAnalysis from './components/HistoricalAnalysis';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold">📈 Stock Market Predictor</h1>
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('comparison')}
                className={`px-4 py-2 rounded ${
                  activeTab === 'comparison'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Comparison
              </button>
              <button
                onClick={() => setActiveTab('watchlist')}
                className={`px-4 py-2 rounded ${
                  activeTab === 'watchlist'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Watchlist
              </button>
              <button
                onClick={() => setActiveTab('trends')}
                className={`px-4 py-2 rounded ${
                  activeTab === 'trends'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Trends
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded ${
                  activeTab === 'history'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                15Y History
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'comparison' && <StockComparison />}
        {activeTab === 'watchlist' && <Watchlist />}
        {activeTab === 'trends' && <TrendCharts />}
        {activeTab === 'history' && <HistoricalAnalysis />}
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-400">
          <p>Real-time Stock Market Prediction System</p>
          <p className="text-sm mt-2">Powered by Machine Learning & Live Market Data</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
