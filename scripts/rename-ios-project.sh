#!/bin/bash

# Script to rename iOS project from TempRNProject to appLLM
set -e

cd "$(dirname "$0")/.."

OLD_NAME="TempRNProject_1765828535"
NEW_NAME="appLLM"
IOS_DIR="ios"

if [ ! -d "$IOS_DIR" ]; then
    echo "❌ iOS directory not found!"
    exit 1
fi

echo "🔄 Renaming iOS project from $OLD_NAME to $NEW_NAME..."

# Rename the main app folder
if [ -d "$IOS_DIR/$OLD_NAME" ]; then
    mv "$IOS_DIR/$OLD_NAME" "$IOS_DIR/$NEW_NAME"
    echo "✅ Renamed app folder"
fi

# Rename the Xcode project
if [ -d "$IOS_DIR/$OLD_NAME.xcodeproj" ]; then
    mv "$IOS_DIR/$OLD_NAME.xcodeproj" "$IOS_DIR/$NEW_NAME.xcodeproj"
    echo "✅ Renamed Xcode project"
fi

# Rename the tests folder
if [ -d "$IOS_DIR/${OLD_NAME}Tests" ]; then
    mv "$IOS_DIR/${OLD_NAME}Tests" "$IOS_DIR/${NEW_NAME}Tests"
    echo "✅ Renamed tests folder"
fi

# Rename scheme file
if [ -f "$IOS_DIR/$NEW_NAME.xcodeproj/xcshareddata/xcschemes/$OLD_NAME.xcscheme" ]; then
    mv "$IOS_DIR/$NEW_NAME.xcodeproj/xcshareddata/xcschemes/$OLD_NAME.xcscheme" \
       "$IOS_DIR/$NEW_NAME.xcodeproj/xcshareddata/xcschemes/$NEW_NAME.xcscheme"
    echo "✅ Renamed scheme file"
fi

# Update project.pbxproj file
if [ -f "$IOS_DIR/$NEW_NAME.xcodeproj/project.pbxproj" ]; then
    sed -i '' "s/$OLD_NAME/$NEW_NAME/g" "$IOS_DIR/$NEW_NAME.xcodeproj/project.pbxproj"
    echo "✅ Updated project.pbxproj"
fi

# Update scheme file
if [ -f "$IOS_DIR/$NEW_NAME.xcodeproj/xcshareddata/xcschemes/$NEW_NAME.xcscheme" ]; then
    sed -i '' "s/$OLD_NAME/$NEW_NAME/g" "$IOS_DIR/$NEW_NAME.xcodeproj/xcshareddata/xcschemes/$NEW_NAME.xcscheme"
    echo "✅ Updated scheme file"
fi

# Update Info.plist
if [ -f "$IOS_DIR/$NEW_NAME/Info.plist" ]; then
    sed -i '' "s/$OLD_NAME/$NEW_NAME/g" "$IOS_DIR/$NEW_NAME/Info.plist"
    echo "✅ Updated Info.plist"
fi

# Update AppDelegate.mm
if [ -f "$IOS_DIR/$NEW_NAME/AppDelegate.mm" ]; then
    sed -i '' "s/$OLD_NAME/$NEW_NAME/g" "$IOS_DIR/$NEW_NAME/AppDelegate.mm"
    echo "✅ Updated AppDelegate.mm"
fi

# Update LaunchScreen.storyboard
if [ -f "$IOS_DIR/$NEW_NAME/LaunchScreen.storyboard" ]; then
    sed -i '' "s/$OLD_NAME/$NEW_NAME/g" "$IOS_DIR/$NEW_NAME/LaunchScreen.storyboard"
    echo "✅ Updated LaunchScreen.storyboard"
fi

echo ""
echo "✨ iOS project renamed successfully!"
echo "Next step: Run 'cd ios && pod install'"



