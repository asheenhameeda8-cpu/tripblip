#!/bin/bash

# Start script for tripblip Docker containers
set -e

echo "🚀 Starting tripblip services with Docker Compose..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if .env file exists, create if not
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cat > .env << EOF
# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=password
MONGO_DB=tripblip_mag

# Redis
REDIS_PASSWORD=redispassword

# Server
NODE_ENV=production
PORT=5000
API_URL=http://localhost:5000

# Hex-Core (Python)
PYTHON_PORT=8000

# Frontend
VITE_API_URL=http://localhost:5000/api

# OpenAI (optional)
OPENAI_API_KEY=

# Firebase (optional)
FIREBASE_PROJECT_ID=
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=
EOF
    echo "✅ Created .env file. Please update with your actual values."
fi

# Start services
echo "🐳 Starting Docker containers..."
docker-compose up -d

echo "⏳ Waiting for services to be ready..."
sleep 5

# Check service status
echo "📊 Service status:"
docker-compose ps

echo ""
echo "✅ Services started!"
echo ""
echo "📍 Access points:"
echo "   Frontend:    http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   Hex-Core:    http://localhost:8000"
echo "   MongoDB:     mongodb://localhost:27017"
echo "   Redis:       localhost:6379"
echo ""
echo "📝 View logs: docker-compose logs -f"
echo "🛑 Stop services: docker-compose down"
