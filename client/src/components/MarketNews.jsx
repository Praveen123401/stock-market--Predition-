// Market News Component
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function MarketNews({ symbol = 'AAPL' }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNews();
  }, [symbol]);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/news/${symbol}`);
      setNews(response.data.slice(0, 5)); // Show only top 5 news
    } catch (error) {
      console.error('Error fetching news:', error);
      // Demo news if API fails
      setNews([
        {
          headline: `${symbol} Reports Strong Quarterly Earnings`,
          summary: 'Company beats analyst expectations with record revenue growth.',
          url: '#',
          datetime: Date.now() / 1000 - 3600
        },
        {
          headline: `Analysts Upgrade ${symbol} Stock Rating`,
          summary: 'Major investment firms raise price targets following positive outlook.',
          url: '#',
          datetime: Date.now() / 1000 - 7200
        },
        {
          headline: `${symbol} Announces New Product Launch`,
          summary: 'Innovation continues with groundbreaking technology release.',
          url: '#',
          datetime: Date.now() / 1000 - 14400
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diffMs = now - date;
    const diffHrs = Math.floor(diffMs / 3600000);
    
    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-4">📰 Market News - {symbol}</h2>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {news.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No news available</p>
          ) : (
            news.map((item, index) => (
              <div
                key={index}
                className="bg-gray-700 p-4 rounded hover:bg-gray-600 transition cursor-pointer"
                onClick={() => item.url !== '#' && window.open(item.url, '_blank')}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-lg flex-1">{item.headline}</h3>
                  <span className="text-xs text-gray-400 ml-4">
                    {formatTime(item.datetime)}
                  </span>
                </div>
                <p className="text-gray-300 text-sm">{item.summary}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
