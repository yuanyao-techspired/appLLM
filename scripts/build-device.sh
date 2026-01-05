#!/bin/bash

# Script to build and install on connected physical device
# Usage: ./scripts/build-device.sh

set -e

cd "$(dirname "$0")/.."

DEVICE_UDID="00008140-000478E81013C01C"
DEVICE_NAME="Maxthor's iPhone 16"

echo "🔨 Building for physical device: $DEVICE_NAME"
echo "📱 UDID: $DEVICE_UDID"
echo ""

# Shutdown all simulators to avoid confusion
echo "🛑 Shutting down all simulators..."
xcrun simctl shutdown all 2>/dev/null || true

# Build using xcodebuild directly
echo "🏗️  Building with xcodebuild..."
cd ios

xcodebuild -workspace appLLM.xcworkspace \
  -scheme appLLM \
  -configuration Debug \
  -destination "id=$DEVICE_UDID" \
  -derivedDataPath build \
  build

echo ""
echo "✅ Build complete!"
echo ""
echo "To install on device, run:"
echo "  xcodebuild -workspace appLLM.xcworkspace -scheme appLLM -configuration Debug -destination 'id=$DEVICE_UDID' install"
echo ""
echo "Or open Xcode and build from there:"
echo "  open appLLM.xcworkspace"



