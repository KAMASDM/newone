#!/bin/bash

# StudyStreak OpenAI Proxy Deployment Script

echo "🚀 Deploying OpenAI Proxy Backend to Netlify..."

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI not found. Installing..."
    npm install -g netlify-cli
fi

# Check if user is logged in
if ! netlify status &> /dev/null; then
    echo "🔐 Please login to Netlify first:"
    netlify login
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Deploy to production
echo "🌐 Deploying to production..."
netlify deploy --prod

echo "✅ Deployment complete!"
echo "📝 Don't forget to set your environment variables in Netlify dashboard:"
echo "   - OPENAI_API_KEY"
echo "   - NODE_ENV=production"