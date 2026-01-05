#!/bin/bash

# Script to initialize native iOS and Android projects for React Native
# Usage: ./scripts/init-native.sh

set -e

echo "🚀 Initializing React Native native projects..."

# Check if React Native CLI is installed
if ! command -v react-native &> /dev/null; then
    echo "📦 Installing React Native CLI..."
    npm install -g @react-native-community/cli
fi

# Create temporary project to extract native folders
TEMP_PROJECT="TempRNProject_$(date +%s)"
echo "📁 Creating temporary project: $TEMP_PROJECT"

npx react-native init "$TEMP_PROJECT" --skip-install --version 0.73.0

# Check if iOS folder already exists
if [ -d "ios" ]; then
    echo "⚠️  iOS folder already exists. Skipping..."
else
    echo "📱 Copying iOS folder..."
    cp -r "$TEMP_PROJECT/ios" ./ios
    echo "✅ iOS folder created"
fi

# Check if Android folder already exists
if [ -d "android" ]; then
    echo "⚠️  Android folder already exists. Skipping..."
else
    echo "🤖 Copying Android folder..."
    cp -r "$TEMP_PROJECT/android" ./android
    echo "✅ Android folder created"
fi

# Clean up temporary project
echo "🧹 Cleaning up temporary project..."
rm -rf "$TEMP_PROJECT"

# Install iOS dependencies (macOS only)
if [[ "$OSTYPE" == "darwin"* ]]; then
    if [ -d "ios" ]; then
        echo "🍎 Installing iOS CocoaPods dependencies..."
        cd ios
        if command -v pod &> /dev/null; then
            pod install
            echo "✅ iOS dependencies installed"
        else
            echo "⚠️  CocoaPods not found. Install it with: sudo gem install cocoapods"
        fi
        cd ..
    fi
else
    echo "ℹ️  Skipping iOS setup (macOS required)"
fi

echo ""
echo "✨ Native projects initialized successfully!"
echo ""
echo "Next steps:"
echo "1. For iOS (macOS): Open ios/appLLM.xcworkspace in Xcode"
echo "2. For Android: Make sure Android Studio and SDK are configured"
echo "3. Run: npm run ios or npm run android"




