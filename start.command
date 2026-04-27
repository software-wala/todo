#!/bin/bash
# Move to the directory where this script is located
cd "$(dirname "$0")"

echo "========================================"
echo "🎯 Starting Shishir's Focus App..."
echo "========================================"

# Set PATH for Node/NPM
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

# Check if node_modules exists, if not, install
if [ ! -d "node_modules" ]; then
    echo "📦 Initializing dependencies... please wait."
    npm install
fi

echo "✅ Environment ready."
echo "🌐 Launching Dashboard and Backend..."

# Run frontend and backend concurrently
npm run dev
