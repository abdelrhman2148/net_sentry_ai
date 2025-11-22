#!/bin/bash

# NetSentry AI Production Deployment Script

echo "🚀 Starting NetSentry AI Production Deployment..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create a .env file with the following variables:"
    echo "  - SECRET_KEY"
    echo "  - POSTGRES_PASSWORD"
    echo "  - GEMINI_API_KEY"
    echo "  - VIRUSTOTAL_API_KEY"
    echo "  - ABUSEIPDB_API_KEY"
    exit 1
fi

# Load environment variables
export $(cat .env | xargs)

echo "✅ Environment variables loaded"

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose -f docker-compose.prod.yml down

# Build images
echo "🔨 Building Docker images..."
docker-compose -f docker-compose.prod.yml build --no-cache

# Start services
echo "🚀 Starting services..."
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to start..."
sleep 10

# Check service status
echo "📊 Service Status:"
docker-compose -f docker-compose.prod.yml ps

echo ""
echo "✅ Deployment complete!"
echo "🌐 Application is running at: http://localhost"
echo "📚 API Documentation: http://localhost/api/docs"
echo ""
echo "To view logs: docker-compose -f docker-compose.prod.yml logs -f"
echo "To stop: docker-compose -f docker-compose.prod.yml down"
