# React Native Starter App

A starter React Native application to help you get started quickly.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **React Native CLI**: `npm install -g react-native-cli`
- **Xcode** (for iOS development on macOS)
- **Android Studio** (for Android development)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

or

```bash
yarn install
```

### 2. Initialize Native Projects (iOS and Android)

Since this is a JavaScript-only starter, you need to generate the native iOS and Android folders. 

📖 **For detailed step-by-step instructions, see [NATIVE_SETUP.md](./NATIVE_SETUP.md)**

**Quick Start (Automated):**
```bash
chmod +x scripts/init-native.sh
./scripts/init-native.sh
```

Here are the main approaches:

#### Option A: Using the Automated Script (Easiest)

Run the provided script:
```bash
chmod +x scripts/init-native.sh
./scripts/init-native.sh
```

#### Option B: Using React Native CLI (Manual)

1. **Install React Native CLI globally** (if not already installed):
   ```bash
   npm install -g @react-native-community/cli
   ```

2. **Generate native projects**:
   ```bash
   npx react-native init TempProject --skip-install
   ```
   This creates a temporary project with native folders.

3. **Copy native folders to your project**:
   ```bash
   # Copy iOS folder
   cp -r TempProject/ios ./ios
   
   # Copy Android folder
   cp -r TempProject/android ./android
   
   # Clean up temporary project
   rm -rf TempProject
   ```

4. **Update native project names** (if needed):
   - **iOS**: Open `ios/appLLM.xcworkspace` in Xcode and update the project name if needed
   - **Android**: Update `android/app/src/main/java/com/appllm/MainActivity.java` and package names if needed

5. **Install iOS dependencies** (macOS only):
   ```bash
   cd ios
   pod install
   cd ..
   ```

#### Option C: Using React Native Upgrade Helper

1. Visit [React Native Upgrade Helper](https://react-native-community.github.io/upgrade-helper/)
2. Select React Native version `0.73.0`
3. Compare the generated `ios/` and `android/` folders structure
4. Manually create the folders following the structure

#### Option D: Manual Setup (Advanced)

**For iOS (macOS only):**

1. Create `ios/` folder structure:
   ```
   ios/
   ├── appLLM/
   ├── appLLM.xcodeproj/
   ├── appLLM.xcworkspace/
   ├── Podfile
   └── Pods/
   ```

2. Install CocoaPods dependencies:
   ```bash
   cd ios
   pod install
   cd ..
   ```

**For Android:**

1. Create `android/` folder structure:
   ```
   android/
   ├── app/
   ├── build.gradle
   ├── gradle/
   ├── gradlew
   ├── settings.gradle
   └── ...
   ```

2. Configure Android SDK path in `android/local.properties`:
   ```properties
   sdk.dir=/path/to/Android/sdk
   ```

#### Verification

After setting up native projects, verify the structure:

```bash
# Check iOS folder exists (macOS)
ls -la ios/

# Check Android folder exists
ls -la android/
```

**Important Notes:**
- iOS development requires **macOS** and **Xcode**
- Android development requires **Android Studio** and **Java Development Kit (JDK)**
- The native folders are large and contain platform-specific code
- You may need to adjust package names and bundle identifiers in native code

### 3. Run the App

#### iOS

```bash
npm run ios
```

or

```bash
yarn ios
```

#### Android

Make sure you have an Android emulator running or a device connected, then:

```bash
npm run android
```

or

```bash
yarn android
```

### 3. Start Metro Bundler

In a separate terminal window:

```bash
npm start
```

or

```bash
yarn start
```

## Project Structure

```
appLLM/
├── App.js              # Main application component
├── index.js            # Application entry point
├── app.json            # App configuration
├── package.json        # Dependencies and scripts
├── babel.config.js     # Babel configuration
├── metro.config.js     # Metro bundler configuration
└── README.md          # This file
```

## Available Scripts

- `npm start` - Start Metro bundler
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## Next Steps

1. Edit `App.js` to customize your app
2. Add your own components in a `components/` folder
3. Set up navigation (React Navigation recommended)
4. Add state management (Redux, Zustand, etc.)
5. Configure your app icons and splash screens

## Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Native Community](https://github.com/react-native-community)
- [Expo Documentation](https://docs.expo.dev/) (if you want to use Expo)

## Troubleshooting

### Common Issues

1. **Metro bundler cache issues**: Run `npm start -- --reset-cache`
2. **iOS build issues**: Run `cd ios && pod install && cd ..`
3. **Android build issues**: Make sure Android SDK and emulator are properly configured

## License

MIT

