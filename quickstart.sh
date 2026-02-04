#!/bin/bash

# ============================================
# Stock Market Prediction - Quick Start
# Mac/Linux Bash Script
# ============================================

echo ""
echo "╔════════════════════════════════════════════════════╗"
echo "║   📈 Stock Market Trend Prediction Platform       ║"
echo "║   Quick Start Setup Script                        ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found! Download from https://nodejs.org/"
    exit 1
fi

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python not found! Download from https://python.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo "✅ Python found: $(python3 --version)"
echo ""
echo "📦 Installing dependencies..."
echo ""

# Install root dependencies
echo "Installing root dependencies..."
npm install

# Install server dependencies
echo "Installing backend dependencies..."
cd server
npm install
cd ..

# Install client dependencies
echo "Installing frontend dependencies..."
cd client
npm install
cd ..

# Install ML dependencies
echo "Installing ML dependencies..."
cd ml_models
pip install -r requirements.txt
cd ..

echo ""
echo "✅ Installation complete!"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Update environment variables:"
echo "   - Copy server/.env.example to server/.env"
echo "   - Add your Finnhub API key"
echo "   - Add Firebase database URL"
echo ""
echo "2. Setup Firebase:"
echo "   - Go to https://firebase.google.com/"
echo "   - Create a project"
echo "   - Download service account key"
echo "   - Save as server/firebase-config.json"
echo ""
echo "3. Open 3 terminals and run:"
echo "   Terminal 1:  cd server && npm run dev"
echo "   Terminal 2:  cd client && npm start"
echo "   Terminal 3:  cd ml_models && python3 prediction_engine.py"
echo ""
echo "4. Open http://localhost:3000 in browser"
echo ""
echo "📚 For detailed setup: Read docs/SETUP_GUIDE.md"
echo ""
