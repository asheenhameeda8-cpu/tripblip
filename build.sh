#!/bin/bash

# Build script for tripblip Docker containers
set -e

echo "🏗️  Building tripblip Docker containers..."

# Build frontend
echo "📦 Building frontend..."
cd frontend
npm install
npm run build
cd ..

# Build hex-core (Python backend)
echo "🐍 Building hex-core..."
cd hex-core
# No build step needed for Python, but ensure dependencies are listed
cd ..

# Build server (Node.js backend)
echo "⚙️  Building server..."
cd server
npm install
cd ..

echo "✅ Build complete! Run './start.sh' to start all services."
