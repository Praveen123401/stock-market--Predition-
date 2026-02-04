// Watchlist Component
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [newSymbol, setNewSymbol] = useState('');
  const [stockData, setStockData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  useEffect(() => {
    if (watchlist.length > 0) {
      fetchAllStockData();
    }
  }, [watchlist]);

  const fetchWatchlist = async () => {
    try {
      const response = await axios.get(`${API_URL}/watchlist`);
      setWatchlist(response.data);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    }
  };

  const fetchAllStockData = async () => {
    setLoading(true);
    try {
      const promises = watchlist.map(symbol =>
        axios.get(`${API_URL}/stock/${symbol}`)
      );
      const responses = await Promise.all(promises);
      
      const data = {};
      responses.forEach(response => {
        data[response.data.symbol] = response.data;
      });
      setStockData(data);
    } catch (error) {
      console.error('Error fetching stock data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = async () => {
    if (!newSymbol.trim()) return;
    
    try {
      await axios.post(`${API_URL}/watchlist`, { symbol: newSymbol.toUpperCase() });
      setWatchlist([...watchlist, newSymbol.toUpperCase()]);
      setNewSymbol('');
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const removeFromWatchlist = (symbol) => {
    setWatchlist(watchlist.filter(s => s !== symbol));
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-4">⭐ My Watchlist</h2>
      
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newSymbol}
          onChange={(e) => setNewSymbol(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addToWatchlist()}
          placeholder="Enter stock symbol (e.g., AAPL)"
          className="flex-1 bg-gray-700 p-2 rounded text-white"
        />
        <button
          onClick={addToWatchlist}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded font-semibold"
        >
          Add
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      ) : (
        <div className="space-y-2">
          {watchlist.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No stocks in watchlist. Add some to get started!
            </p>
          ) : (
            watchlist.map(symbol => {
              const data = stockData[symbol];
              return (
                <div
                  key={symbol}
                  className="bg-gray-700 p-4 rounded flex justify-between items-center hover:bg-gray-600 transition"
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{symbol}</h3>
                    {data && (
                      <>
                        <p className="text-2xl font-semibold text-blue-400">
                          ${data.price?.toFixed(2)}
                        </p>
                        <p className={`text-sm ${data.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {data.change >= 0 ? '↑' : '↓'} ${Math.abs(data.change)?.toFixed(2)} ({data.changePercent?.toFixed(2)}%)
                        </p>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => removeFromWatchlist(symbol)}
                    className="text-red-500 hover:text-red-400 text-xl px-3"
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
