#!/bin/bash

# Canteen System Deployment Script
# Usage: ./deploy.sh [dev|prod]

set -e

ENVIRONMENT=${1:-dev}
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Deploying Canteen System in $ENVIRONMENT environment..."

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ Error: .env file not found. Copy .env.example to .env and configure your variables."
    exit 1
fi

# Load environment variables
set -a
source .env
set +a

# Validate required environment variables
required_vars=("DB_ROOT_PASSWORD" "DB_PASSWORD" "JWT_SECRET" "MAIL_USERNAME" "MAIL_PASSWORD")
for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Error: Required environment variable $var is not set"
        exit 1
    fi
done

echo "✅ Environment validation passed"

# Build and start services
if [ "$ENVIRONMENT" = "prod" ]; then
    echo "🏗️ Building for production..."
    docker-compose -f docker-compose.yml up --build -d
else
    echo "🏗️ Building for development..."
    docker-compose -f docker-compose.yml up --build -d
fi

echo "⏳ Waiting for services to be healthy..."
sleep 30

# Check service health
echo "🔍 Checking service health..."

# Check MySQL
if docker-compose exec -T mysql mysqladmin ping -h localhost --silent; then
    echo "✅ MySQL is healthy"
else
    echo "❌ MySQL health check failed"
    exit 1
fi

# Check Backend
if curl -f http://localhost:8080/actuator/health > /dev/null 2>&1; then
    echo "✅ Backend is healthy"
else
    echo "❌ Backend health check failed"
    exit 1
fi

# Check Frontend
if curl -f http://localhost > /dev/null 2>&1; then
    echo "✅ Frontend is healthy"
else
    echo "❌ Frontend health check failed"
    exit 1
fi

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📊 Service URLs:"
echo "  • Frontend: http://localhost"
echo "  • Backend API: http://localhost:8080/api"
echo "  • MySQL: localhost:3306"
echo ""
echo "🔐 Default Admin Credentials:"
echo "  • Username: admin"
echo "  • Password: admin@123"
echo ""
echo "📝 Useful commands:"
echo "  • View logs: docker-compose logs -f [service_name]"
echo "  • Stop services: docker-compose down"
echo "  • Restart service: docker-compose restart [service_name]"