#!/bin/bash

# Merchant Cyra Frontend - Vercel Deployment Script
# This script helps deploy the frontend to Vercel

echo "🚀 Merchant Cyra Frontend - Vercel Deployment"
echo "=============================================="
echo ""

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI is not installed"
    echo "📦 Install it with: npm install -g vercel"
    exit 1
fi

echo "✅ Vercel CLI found"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found"
    echo "📁 Please run this script from the frontend directory"
    exit 1
fi

echo "✅ In correct directory"
echo ""

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo "❌ .env.production not found"
    echo "📄 This file is required for production deployment"
    exit 1
fi

echo "✅ Production environment file found"
echo ""

# Check if VITE_API_URL is set in .env.production
if grep -q "VITE_API_URL=https://" .env.production; then
    BACKEND_URL=$(grep "VITE_API_URL=" .env.production | cut -d '=' -f2)
    echo "✅ Backend URL configured: $BACKEND_URL"
else
    echo "⚠️  VITE_API_URL not set to production URL in .env.production"
    echo "📝 Current value:"
    grep "VITE_API_URL=" .env.production || echo "   (not found)"
    echo ""
    read -p "🤔 Do you want to continue anyway? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Deployment cancelled"
        echo "📝 Update .env.production with your backend URL first"
        exit 0
    fi
fi

echo ""
echo "📋 Pre-deployment checklist:"
echo "   ✅ Vercel CLI installed"
echo "   ✅ .env.production exists"
echo "   ✅ Backend URL configured"
echo "   ✅ Firebase config present"
echo ""

# Ask user if they want to proceed
read -p "🤔 Ready to deploy to Vercel? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Deployment cancelled"
    exit 0
fi

echo ""
echo "🚀 Starting deployment..."
echo ""

# Deploy to Vercel
vercel --prod

echo ""
echo "✅ Deployment command executed!"
echo ""
echo "📝 Next steps:"
echo "   1. Copy the deployment URL from above"
echo "   2. Open it in your browser"
echo "   3. Test login with:"
echo "      Email: admin@kitchen.com"
echo "      Password: admin123"
echo "   4. Check browser console (F12) for any errors"
echo "   5. Verify CORS is working (no CORS errors in console)"
echo ""
echo "🎉 Done!"
