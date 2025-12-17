# Docker Setup for tripblip

## Overview

This document describes the Docker Compose setup for the tripblip development environment.

## Services

### 1. MongoDB (`mongodb`)
- **Port**: 27017
- **Container**: `tripblip-mongodb-dev`
- **Purpose**: Primary database for all application data
- **Credentials**: Set via `MONGO_ROOT_USER` and `MONGO_ROOT_PASSWORD` env vars

### 2. Redis (`redis`)
- **Port**: 6379
- **Container**: `tripblip-redis-dev`
- **Purpose**: Caching and session storage
- **Password**: Set via `REDIS_PASSWORD` env var

### 3. Backend API (`backend`)
- **Port**: 5000
- **Container**: `tripblip-backend-dev`
- **Purpose**: Node.js Express backend server
- **Dependencies**: MongoDB, Redis, hex-core (pyagent)
- **Key Environment Variables**:
  - `HEX_CORE_URL`: http://pyagent:8000 (internal Docker network)
  - `PYAGENT_API_KEY`: API key for hex-core authentication
  - `MONGO_URI`: MongoDB connection string
  - `REDIS_URL`: Redis connection string

### 4. Hex-Core / Python Agent (`pyagent`)
- **Port**: 8000
- **Container**: `tripblip-pyagent-dev`
- **Purpose**: Python FastAPI service for AI assistant and RAG pipeline
- **Dependencies**: MongoDB, Redis
- **Key Features**:
  - AI Assistant for group chats
  - RAG indexing with Haystack
  - Message indexing pipeline
- **Key Environment Variables**:
  - `OPENAI_API_KEY`: Required for AI features
  - `MONGO_HOST`: mongodb (Docker service name)
  - `MONGO_USER` / `MONGO_PASSWORD`: MongoDB credentials
  - `PYAGENT_API_KEY`: API key for authentication

### 5. Frontend (`frontend-dev`)
- **Port**: 5173
- **Container**: `tripblip-frontend-dev`
- **Purpose**: React frontend with Vite HMR
- **Dependencies**: Backend, hex-core
- **Key Environment Variables**:
  - `VITE_API_URL`: http://localhost:5000/api
  - `VITE_PYAGENT_URL`: http://localhost:8000

### 6. Mongo Express (`mongo-express`)
- **Port**: 8081
- **Container**: `tripblip-mongo-express-dev`
- **Purpose**: Web-based MongoDB admin interface

## Network

All services run on the `tripblip-dev-network` bridge network, allowing them to communicate using service names (e.g., `http://pyagent:8000`, `http://mongodb:27017`).

## Volumes

- `mongodb_dev_data`: Persistent MongoDB data
- `redis_dev_data`: Persistent Redis data
- `hex_core_logs`: Hex-core application logs

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=password
MONGO_DB=tripblip_mag

# Redis
REDIS_PASSWORD=redispassword

# JWT
JWT_SECRET=your_jwt_secret_key_here

# OpenAI (Required for AI features)
OPENAI_API_KEY=your_openai_api_key

# Hex-core API Key
PYAGENT_API_KEY=your_secure_api_key_here

# Optional: External APIs
GOOGLE_MAPS_API_KEY=your_google_maps_key
OPENWEATHER_API_KEY=your_openweather_key
EVENTBRITE_API_KEY=your_eventbrite_key
YELP_API_KEY=your_yelp_key

# Optional: Firebase
FIREBASE_DATABASE_URL=your_firebase_url
```

## Usage

### Start all services:
```bash
docker-compose -f docker-compose.dev.yml up -d
```

### View logs:
```bash
# All services
docker-compose -f docker-compose.dev.yml logs -f

# Specific service
docker-compose -f docker-compose.dev.yml logs -f pyagent
docker-compose -f docker-compose.dev.yml logs -f backend
```

### Stop all services:
```bash
docker-compose -f docker-compose.dev.yml down
```

### Rebuild services:
```bash
docker-compose -f docker-compose.dev.yml build --no-cache
docker-compose -f docker-compose.dev.yml up -d
```

## Service Health Checks

- **Backend**: http://localhost:5000/api/health
- **Hex-core**: http://localhost:8000/health
- **Mongo Express**: http://localhost:8081

## Real-time Features

The system includes:
- **Socket.IO** for real-time group chat messages
- **Real-time sync** from MongoDB to frontend
- **AI Assistant** in hex-core with RAG pipeline
- **Message indexing** in Haystack for semantic search

## Troubleshooting

### Hex-core not connecting to MongoDB
- Verify `MONGO_USER` and `MONGO_PASSWORD` match MongoDB credentials
- Check that `MONGO_HOST` is set to `mongodb` (Docker service name)
- Ensure MongoDB is running: `docker-compose -f docker-compose.dev.yml ps mongodb`

### Backend not connecting to hex-core
- Verify `HEX_CORE_URL` is set to `http://pyagent:8000` (internal network)
- Check `PYAGENT_API_KEY` matches in both services
- Verify hex-core is healthy: `curl http://localhost:8000/health`

### Frontend not connecting
- Verify `VITE_API_URL` and `VITE_PYAGENT_URL` are correct
- Check browser console for CORS errors
- Ensure backend and hex-core are running

