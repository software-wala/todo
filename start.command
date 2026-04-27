#!/bin/bash
# Move to the directory where this script is located
cd "$(dirname "$0")"

echo "========================================"
echo "🎯 Starting Shishir's Focus App..."
echo "========================================"

# Set PATH for Node/NPM
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

# Install dependencies if needed
if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing client dependencies..."
    cd client && npm install && cd ..
fi

if [ ! -d "server/node_modules" ]; then
    echo "📦 Installing server dependencies..."
    cd server && npm install && cd ..
fi

echo "✅ Environment ready."
echo "🌐 Launching Dashboard and Backend..."

# Run frontend and backend concurrently
# Using & to run in background
cd server && npm start & 
cd client && npm run dev
