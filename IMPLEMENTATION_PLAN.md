# Implementation Plan: On-Device LLM Translation & Notes App

## Executive Summary

This document provides a detailed, executable implementation plan for building a React Native iOS app that runs a fully on-device LLM (Qwen2.5-0.5B-Instruct) for translation and note-taking. The plan identifies gaps, dependencies, and provides step-by-step implementation phases.

**Each phase is independently buildable and testable** - you should complete and verify each phase before moving to the next.

### Quick Phase Reference

| Phase | Name | Testable On | Time | What You Can Test |
|-------|------|-------------|------|------------------|
| **1** | Foundation & UI | iOS Simulator | 6-8h | Complete UI, navigation, mock translation |
| **2** | Storage & Notes | iOS Simulator | 6-8h | Real database, notes persist, search/filter |
| **3** | Model Management | Physical Device | 6-8h | Model download, file system, settings |
| **4** | LLM Integration | Physical Device | 12-16h | Real LLM translation, full workflow |
| **5** | Polish & Optimization | Physical Device | 10-12h | Error handling, UX, performance |

**Total**: 40-52 hours

---

## Current State Analysis

### ✅ What Exists
- Basic React Native 0.73.0 project scaffold
- iOS project structure (Xcode project configured)
- Android project structure (not primary focus)
- TypeScript in devDependencies (not configured)
- Basic App.js with welcome screen
- ESLint and Prettier configured

### ❌ What's Missing (Gaps Identified)

#### 1. TypeScript Configuration
- No `tsconfig.json`
- App.js is JavaScript, not TypeScript
- No type definitions for custom modules

#### 2. Navigation
- No navigation library installed
- No screen routing structure
- No tab/stack navigation setup

#### 3. LLM Runtime Integration
- No `llama.rn` package
- No native module bridge setup
- No model loading/downloading infrastructure
- No LLMService abstraction layer

#### 4. Data Storage
- No SQLite library
- No database schema
- No database initialization/migration logic
- No data access layer (DAO/repository pattern)

#### 5. File System Management
- No file system utilities for model storage
- No model download mechanism
- No checksum verification
- No Application Support directory access

#### 6. UI Components
- No Translate screen
- No Notes list screen
- No Note detail screen
- No Settings screen
- No language selector components
- No loading/error state components

#### 7. Business Logic
- No translation prompt templates
- No language code mapping
- No output validation/constraints
- No error handling framework
- No state management (context/redux/zustand)

#### 8. Model Management
- No model download flow
- No model status tracking
- No model path management
- No model verification (checksum)

#### 9. Native iOS Configuration
- No llama.rn pod configuration
- No iOS permissions for file system access
- No App Transport Security exceptions (if needed for model download)

---

## Dependencies Required

### JavaScript/TypeScript Packages

```json
{
  "dependencies": {
    "@react-navigation/native": "^6.x",
    "@react-navigation/bottom-tabs": "^6.x",
    "@react-navigation/native-stack": "^6.x",
    "react-native-screens": "^3.x",
    "react-native-safe-area-context": "^4.x",
    "react-native-gesture-handler": "^2.x",
    "@react-native-community/netinfo": "^11.x", // For download status
    "react-native-fs": "^2.x", // File system operations
    "react-native-quick-sqlite": "^7.x", // SQLite database (recommended for RN 0.73)
    // Alternative: "react-native-sqlite-storage": "^6.x" if quick-sqlite has issues
    "react-native-get-random-values": "^1.x", // For UUID generation
    "llama.rn": "^x.x.x" // Verified: exists on npm
  },
  "devDependencies": {
    "@types/react-native": "^0.73.x"
  }
}
```

### Native iOS Dependencies (CocoaPods)
- `llama.rn` (via npm, requires `pod install`)
- System frameworks: Foundation, Metal (for GPU acceleration)
- **iOS Capabilities Required**:
  - Extended Virtual Addressing
  - Increased Memory Limit
- **Hardware Requirements**: Apple7 GPU or higher (iPhone 16 Pro ✅)
- **Limitation**: Not supported on iOS Simulator (must test on physical device)

### External Resources
- Qwen2.5-0.5B-Instruct GGUF model file (4-bit quantized)
  - Source: Hugging Face or official Qwen repository
  - Expected size: ~300-400 MB
  - Format: `.gguf`
  - Checksum: SHA256 hash for verification

---

## Implementation Phases

Each phase is designed to be **independently buildable and testable**. You should be able to build to device and verify success before moving to the next phase.

---

### Phase 1: Foundation & UI (Testable on Simulator)

**Goal**: Complete UI with navigation and mock data. App builds and runs, all screens are accessible.

**Test Criteria**: 
- ✅ App builds successfully to iOS Simulator
- ✅ Can navigate between all screens (Translate, Notes, Settings)
- ✅ All UI components render correctly
- ✅ Mock translation works (returns fake translated text)
- ✅ Can view mock notes in list and detail screens

#### 1.1 Project Setup
- [ ] Create `tsconfig.json` with React Native TypeScript preset
- [ ] Rename `App.js` → `App.tsx`
- [ ] Configure Metro bundler for TypeScript
- [ ] Add type definitions for React Native modules
- [ ] Verify TypeScript compilation works

#### 1.2 Navigation Setup
- [ ] Install React Navigation dependencies:
  ```bash
  npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack
  npm install react-native-screens react-native-safe-area-context react-native-gesture-handler
  ```
- [ ] Create directory structure:
  ```
  src/
    ├── screens/
    ├── components/
    ├── types/
    ├── navigation/
    └── context/
  ```
- [ ] Create `AppNavigator.tsx`:
  - [ ] Tab navigator (Translate, Notes, Settings)
  - [ ] Stack navigator for Notes → NoteDetail
- [ ] Update `App.tsx` to use navigator

#### 1.3 UI Screens (With Mock Data)
- [ ] Create `TranslateScreen.tsx`:
  - [ ] Text input field
  - [ ] Source/Target language selectors (use `LanguageSelector` component)
  - [ ] Translate button (calls mock function)
  - [ ] Output display area
  - [ ] "Save to Notes" button (saves to mock storage)
  - [ ] Loading state UI
  - [ ] Error state UI
- [ ] Create `NotesScreen.tsx`:
  - [ ] FlatList with mock notes data
  - [ ] Search bar (UI only, no filtering yet)
  - [ ] Empty state
  - [ ] Navigation to NoteDetailScreen
- [ ] Create `NoteDetailScreen.tsx`:
  - [ ] Display note details from route params
  - [ ] Copy buttons (UI only)
  - [ ] Delete button (UI only)
  - [ ] "Regenerate" button (disabled)
- [ ] Create `SettingsScreen.tsx`:
  - [ ] Model status: "Not Downloaded" (hardcoded)
  - [ ] "Download Model" button (disabled)
  - [ ] App version display

#### 1.4 Shared Components
- [ ] Create `LanguageSelector.tsx`:
  - [ ] Dropdown/picker for language selection
  - [ ] Language list (ISO 639-1 codes with display names)
- [ ] Create `LoadingIndicator.tsx`
- [ ] Create `ErrorMessage.tsx`

#### 1.5 Mock Services
- [ ] Create `MockLLMService.ts`:
  - [ ] `translate()` method that returns fake translated text
  - [ ] Simulates 1-2 second delay
  - [ ] Returns text like: `"[Mock Translation] ${inputText}"`
- [ ] Create `MockStorageService.ts`:
  - [ ] In-memory array to store notes
  - [ ] CRUD operations (create, read, delete)
  - [ ] Notes persist only during app session

#### 1.6 State Management
- [ ] Create `AppContext.tsx`:
  - [ ] Notes state (from mock storage)
  - [ ] Loading states
  - [ ] Model status (hardcoded to "not downloaded")
- [ ] Wrap app with context provider

#### 1.7 Types
- [ ] Create `types/Note.ts`
- [ ] Create `types/Language.ts`

**Build & Test Checklist**:
- [ ] `npm run ios:simulator` builds successfully
- [ ] App launches on iOS Simulator
- [ ] Can navigate to all 4 screens (Translate, Notes, Settings, NoteDetail)
- [ ] Translate screen: Enter text, select languages, click translate → see mock result
- [ ] Translate screen: Click "Save to Notes" → note appears in Notes list
- [ ] Notes screen: See list of saved notes
- [ ] Notes screen: Tap note → navigates to detail screen
- [ ] NoteDetail screen: Shows note content correctly
- [ ] Settings screen: Shows "Model Not Downloaded" status

**Estimated Time**: 6-8 hours

---

### Phase 2: Storage & Notes (Testable on Simulator)

**Goal**: Real database storage. Notes persist across app restarts. Full notes workflow works.

**Test Criteria**:
- ✅ App builds successfully to iOS Simulator
- ✅ Can create notes and they persist after app restart
- ✅ Can search and filter notes
- ✅ Can delete notes
- ✅ Translation still uses mock (no LLM yet)

#### 2.1 Database Setup
- [ ] Install SQLite library:
  ```bash
  npm install react-native-quick-sqlite
  cd ios && pod install && cd ..
  ```
- [ ] Create `DatabaseService.ts`:
  - [ ] Database initialization
  - [ ] Schema creation:
    ```sql
    CREATE TABLE notes (
      id TEXT PRIMARY KEY,
      createdAt INTEGER NOT NULL,
      sourceLanguage TEXT NOT NULL,
      targetLanguage TEXT NOT NULL,
      originalText TEXT NOT NULL,
      translatedText TEXT NOT NULL
    );
    CREATE INDEX idx_createdAt ON notes(createdAt DESC);
    CREATE INDEX idx_sourceLanguage ON notes(sourceLanguage);
    CREATE INDEX idx_targetLanguage ON notes(targetLanguage);
    ```
  - [ ] `createNote()` - Insert new note
  - [ ] `getAllNotes()` - Get all notes, sorted by date
  - [ ] `getNoteById()` - Get single note
  - [ ] `searchNotes()` - Search by text content
  - [ ] `filterNotesByLanguage()` - Filter by source/target language
  - [ ] `deleteNote()` - Delete note by ID
  - [ ] `updateNote()` - Update note (for regenerate)
- [ ] Create TypeScript types for Note entity
- [ ] Test database operations with console logs

#### 2.2 Replace Mock Storage
- [ ] Update `AppContext.tsx`:
  - [ ] Replace mock storage with `DatabaseService`
  - [ ] Load notes from database on app start
  - [ ] Update notes state when database changes
- [ ] Update `TranslateScreen.tsx`:
  - [ ] Wire "Save to Notes" to `DatabaseService.createNote()`
  - [ ] Refresh notes list after save
- [ ] Update `NotesScreen.tsx`:
  - [ ] Load notes from `DatabaseService.getAllNotes()`
  - [ ] Implement search functionality
  - [ ] Implement filter by language
  - [ ] Pull-to-refresh to reload notes
- [ ] Update `NoteDetailScreen.tsx`:
  - [ ] Load note from database using ID from route params
  - [ ] Wire delete button to `DatabaseService.deleteNote()`
  - [ ] Navigate back after delete

#### 2.3 File System Utilities (Basic)
- [ ] Install `react-native-fs`:
  ```bash
  npm install react-native-fs
  cd ios && pod install && cd ..
  ```
- [ ] Create `utils/fileSystem.ts`:
  - [ ] Get Application Support directory path
  - [ ] Check file existence
  - [ ] Create directories
  - [ ] Basic file operations (for future model storage)

**Build & Test Checklist**:
- [ ] `npm run ios:simulator` builds successfully
- [ ] Create a note → close app → reopen app → note still exists ✅
- [ ] Create multiple notes → all appear in list
- [ ] Search notes by text → results filter correctly
- [ ] Filter notes by language → results filter correctly
- [ ] Delete note → note disappears from list
- [ ] Delete note → close app → reopen → note still deleted ✅
- [ ] Translation still works (using mock service)

**Estimated Time**: 6-8 hours

---

### Phase 3: Model Management (Testable on Device)

**Goal**: Model download and verification. Settings screen shows real model status.

**Test Criteria**:
- ✅ App builds successfully to physical iPhone 16 Pro
- ✅ Can download model file from URL
- ✅ Download progress is shown
- ✅ Model file is saved to Application Support directory
- ✅ Settings screen shows "Model Downloaded" when file exists
- ✅ Model checksum verification works (if checksum provided)
- ⚠️ **Note**: This phase requires physical device (llama.rn not needed yet, but file system testing is better on device)

#### 3.1 Model Download Infrastructure
- [ ] Create `utils/modelDownload.ts`:
  - [ ] Model URL configuration (hardcode for now, or use environment variable)
  - [ ] Download function using `react-native-fs`:
    - [ ] Show progress (bytes downloaded / total)
    - [ ] Save to Application Support directory
    - [ ] Handle network errors
    - [ ] Handle interruption/resume (optional for MVP)
  - [ ] SHA256 checksum verification (if checksum available)
  - [ ] Return download status (success/error/progress)
- [ ] Create model path management:
  - [ ] Get model file path
  - [ ] Check if model exists
  - [ ] Get model file size
  - [ ] Delete model file (for reset)

#### 3.2 Settings Screen Integration
- [ ] Update `SettingsScreen.tsx`:
  - [ ] Check if model file exists on mount
  - [ ] Display model status: "Downloaded" or "Not Downloaded"
  - [ ] Display model file size if downloaded
  - [ ] Wire "Download Model" button:
    - [ ] Show download progress indicator
    - [ ] Disable button during download
    - [ ] Show progress percentage
    - [ ] Show success/error message
  - [ ] Wire "Reset Model" button:
    - [ ] Delete model file
    - [ ] Update status display
    - [ ] Show confirmation dialog

#### 3.3 App Context Updates
- [ ] Update `AppContext.tsx`:
  - [ ] Add model status state (downloaded/not downloaded/downloading)
  - [ ] Add model file path state
  - [ ] Add download progress state
  - [ ] Functions to check model status
  - [ ] Functions to trigger download

#### 3.4 iOS Configuration
- [ ] Verify App Transport Security allows model download URL
- [ ] Test file system access on device
- [ ] Verify Application Support directory is writable

**Build & Test Checklist**:
- [ ] `npm run ios:device` builds successfully to iPhone 16 Pro
- [ ] Settings screen shows "Model Not Downloaded" initially
- [ ] Click "Download Model" → download starts
- [ ] Progress indicator shows download progress
- [ ] Download completes → Settings shows "Model Downloaded"
- [ ] Close app → reopen → Settings still shows "Model Downloaded" ✅
- [ ] Check Application Support directory → model file exists
- [ ] Click "Reset Model" → model file deleted, status updates
- [ ] Model file size is displayed correctly

**Estimated Time**: 6-8 hours

---

### Phase 4: LLM Integration (Testable on Device)

**Goal**: Full translation functionality with real LLM. End-to-end workflow works.

**Test Criteria**:
- ✅ App builds successfully to physical iPhone 16 Pro
- ✅ Model loads successfully from downloaded file
- ✅ Translation works with real LLM
- ✅ Can translate text in multiple language pairs
- ✅ Translated text is accurate (for 0.5B model expectations)
- ✅ Translation latency is acceptable (< 3s for paragraphs)
- ✅ Notes can be saved with real translations
- ⚠️ **Note**: This phase requires physical device (llama.rn requires real hardware)

#### 4.1 llama.rn Installation
- [ ] Install `llama.rn`:
  ```bash
  npm install llama.rn
  cd ios && pod install && cd ..
  ```
- [ ] Configure iOS capabilities in Xcode:
  - [ ] Enable "Extended Virtual Addressing"
  - [ ] Enable "Increased Memory Limit"
  - [ ] Verify Metal support (iPhone 16 Pro has Apple7+ GPU)
- [ ] Verify native module linking
- [ ] Test basic import: `import { initLlama } from 'llama.rn'`

#### 4.2 LLMService Implementation
- [ ] Create `services/LLMService.ts`:
  - [ ] Interface:
    ```typescript
    interface LLMService {
      initModel(modelPath: string): Promise<void>;
      translate(text: string, sourceLang: string, targetLang: string): Promise<string>;
      isModelLoaded(): boolean;
      unloadModel(): Promise<void>;
    }
    ```
  - [ ] Implement `initModel()`:
    - [ ] Validate model path exists
    - [ ] Call `initLlama()` with configuration:
      ```typescript
      {
        model: modelPath,
        use_mlock: true,
        n_ctx: 2048,
        n_gpu_layers: 99, // Use Metal on iOS
      }
      ```
    - [ ] Store context reference
    - [ ] Handle loading errors
    - [ ] Set model loaded state
  - [ ] Implement `translate()`:
    - [ ] Build translation prompt (use `prompts.ts`)
    - [ ] Call `context.completion()`:
      ```typescript
      {
        prompt: translationPrompt,
        n_predict: 512,
        stop: ['</s>', '<|end|>'],
      }
      ```
    - [ ] Parse and validate output
    - [ ] Return translated text
  - [ ] Add error handling and timeout

#### 4.3 Prompt Templates
- [ ] Create `utils/prompts.ts`:
  - [ ] Translation prompt template:
    ```
    You are a translation engine.
    Translate the following text from {SOURCE_LANG} to {TARGET_LANG}.
    Return only the translated text. Do not add commentary.

    Text:
    """
    {INPUT_TEXT}
    """
    ```
  - [ ] Language name mapping (ISO 639-1 → display names)
  - [ ] Function to build translation prompt

#### 4.4 Model Initialization Flow
- [ ] Update `App.tsx` or create initialization hook:
  - [ ] On app launch, check if model file exists
  - [ ] If exists, auto-initialize LLMService
  - [ ] Show loading indicator during init
  - [ ] Handle initialization errors
  - [ ] Update AppContext with model loaded state
- [ ] Update `SettingsScreen.tsx`:
  - [ ] Show "Model Loaded" status when LLMService is initialized
  - [ ] Show "Model Downloaded but Not Loaded" if file exists but not initialized

#### 4.5 Connect UI to Real LLM
- [ ] Update `TranslateScreen.tsx`:
  - [ ] Replace `MockLLMService` with real `LLMService`
  - [ ] Check if model is loaded before enabling translate button
  - [ ] If model not loaded, show message: "Model not loaded. Please wait..."
  - [ ] Wire translate button to `LLMService.translate()`
  - [ ] Show loading state during translation
  - [ ] Display translated result
  - [ ] Handle errors gracefully
  - [ ] Enable "Save to Notes" after successful translation
- [ ] Update `NoteDetailScreen.tsx`:
  - [ ] Wire "Regenerate" button to `LLMService.translate()`
  - [ ] Update note in database after regeneration
  - [ ] Refresh display with new translation

#### 4.6 Remove Mock Services
- [ ] Remove `MockLLMService.ts`
- [ ] Remove `MockStorageService.ts` (already replaced in Phase 2)
- [ ] Update all imports

**Build & Test Checklist**:
- [ ] `npm run ios:device` builds successfully to iPhone 16 Pro
- [ ] App launches → model auto-loads if file exists
- [ ] Settings shows "Model Loaded" after initialization
- [ ] Translate screen: Enter text → select languages → translate
- [ ] Translation completes and shows result (< 3s for short text)
- [ ] Translation result is accurate (for 0.5B model quality expectations)
- [ ] Can translate multiple language pairs (en→es, es→fr, etc.)
- [ ] Can save translated text to notes
- [ ] NoteDetail: "Regenerate" button works and updates translation
- [ ] App works fully offline (no network needed after model download)
- [ ] Error handling: Invalid model path shows error message
- [ ] Error handling: Translation failure shows user-friendly error

**Estimated Time**: 12-16 hours

---

### Phase 5: Polish & Optimization (Testable on Device)

**Goal**: Production-ready app with error handling, UX improvements, and performance optimization.

**Test Criteria**:
- ✅ All error scenarios handled gracefully
- ✅ UX is polished (loading states, feedback, etc.)
- ✅ Performance is optimized
- ✅ App is stable under various usage patterns
- ✅ Memory usage is reasonable

#### 5.1 Error Handling
- [ ] Create comprehensive error types:
  - [ ] `ModelNotFoundError`
  - [ ] `ModelLoadError`
  - [ ] `TranslationError`
  - [ ] `NetworkError` (for download)
  - [ ] `StorageError`
- [ ] Update all services to throw typed errors
- [ ] Create user-friendly error messages
- [ ] Add error recovery strategies:
  - [ ] Retry translation on failure
  - [ ] Retry model download on network error
  - [ ] Clear corrupted model and re-download
- [ ] Add error logging (console for now)

#### 5.2 UX Enhancements
- [ ] Add loading indicators for all async operations:
  - [ ] Model initialization
  - [ ] Translation
  - [ ] Model download
  - [ ] Note operations
- [ ] Add toast notifications:
  - [ ] "Note saved successfully"
  - [ ] "Note deleted"
  - [ ] "Translation completed"
  - [ ] Error messages
- [ ] Copy-to-clipboard functionality:
  - [ ] Copy original text
  - [ ] Copy translated text
  - [ ] Show feedback when copied
- [ ] Improve empty states with helpful messages
- [ ] Keyboard handling: Dismiss on scroll
- [ ] Pull-to-refresh on Notes screen (already done, verify it works)

#### 5.3 Performance Optimization
- [ ] Debounce search input (300ms delay)
- [ ] Memoize expensive components:
  - [ ] LanguageSelector
  - [ ] Note list items
- [ ] Optimize FlatList:
  - [ ] Add `getItemLayout` if possible
  - [ ] Add `keyExtractor`
  - [ ] Add `removeClippedSubviews={true}`
- [ ] Optimize database queries:
  - [ ] Verify indexes are used
  - [ ] Add query result caching if needed
- [ ] Lazy load model (only initialize when needed, not on app start)

#### 5.4 Settings Enhancements
- [ ] Display detailed model info:
  - [ ] Model file size
  - [ ] Model quantization (4-bit)
  - [ ] Model version/name
- [ ] Add "Clear All Notes" option with confirmation
- [ ] Add export notes functionality (JSON format)
- [ ] Display app version and build number

#### 5.5 iOS-Specific Polish
- [ ] Verify App Transport Security settings
- [ ] Test memory usage under load:
  - [ ] Create 100+ notes
  - [ ] Perform multiple translations
  - [ ] Monitor memory usage
- [ ] Test battery impact:
  - [ ] Run app for extended period
  - [ ] Monitor battery drain
- [ ] Background state handling:
  - [ ] Save state when app goes to background
  - [ ] Restore state when app returns to foreground

#### 5.6 Final Testing
- [ ] Manual testing checklist:
  - [ ] Model download flow (success and failure)
  - [ ] Model loading (success and failure)
  - [ ] Translation for all supported language pairs
  - [ ] Translation with various text lengths
  - [ ] Notes CRUD operations
  - [ ] Search and filter functionality
  - [ ] Error scenarios (network failure, invalid input, etc.)
  - [ ] Offline functionality
  - [ ] App restart (state persistence)
- [ ] Performance testing:
  - [ ] Translation latency measurement (target: < 3s for paragraphs)
  - [ ] Memory profiling (target: < 500MB)
  - [ ] Battery impact assessment
  - [ ] App startup time

**Build & Test Checklist**:
- [ ] All previous phase tests still pass
- [ ] Error scenarios show user-friendly messages
- [ ] Loading states appear for all async operations
- [ ] Toast notifications appear for user actions
- [ ] Copy-to-clipboard works and shows feedback
- [ ] Search is debounced and performs well
- [ ] Notes list scrolls smoothly with 100+ items
- [ ] Memory usage stays under 500MB during normal use
- [ ] App handles background/foreground transitions gracefully
- [ ] Export notes functionality works

**Estimated Time**: 10-12 hours

---

## Technical Details & Decisions

### Model Source & Download
- **Model**: Qwen2.5-0.5B-Instruct-GGUF (4-bit quantized)
- **Source Options**:
  1. Hugging Face: `Qwen/Qwen2.5-0.5B-Instruct-GGUF`
  2. Official Qwen repository
  3. Self-hosted CDN (for production)
- **Download Strategy**:
  - Use `react-native-fs` for file download
  - Show progress indicator
  - Verify SHA256 checksum after download
  - Store in Application Support directory (persists across updates)

### Language Support
- **Initial Languages**: English, Spanish, French, German, Chinese, Japanese, Korean
- **Language Codes**: ISO 639-1 (2-letter codes)
- **Language Mapping**: Create `LANGUAGES` constant with code → display name

### Database Schema
```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  createdAt INTEGER NOT NULL,
  sourceLanguage TEXT NOT NULL,
  targetLanguage TEXT NOT NULL,
  originalText TEXT NOT NULL,
  translatedText TEXT NOT NULL
);

CREATE INDEX idx_createdAt ON notes(createdAt DESC);
CREATE INDEX idx_sourceLanguage ON notes(sourceLanguage);
CREATE INDEX idx_targetLanguage ON notes(targetLanguage);
```

### Prompt Template Structure
```typescript
const TRANSLATION_PROMPT = `You are a translation engine.
Translate the following text from {SOURCE_LANG} to {TARGET_LANG}.
Return only the translated text. Do not add commentary.

Text:
"""
{INPUT_TEXT}
"""`;
```

### Error Handling Strategy
- Use TypeScript discriminated unions for error types
- Wrap all LLM calls in try-catch
- Show user-friendly messages
- Log technical details to console
- Provide retry mechanisms where appropriate

---

## Risk Mitigation

### Risk 1: llama.rn Package Compatibility
**Status**: ✅ Package exists and is available
**Mitigation**:
- Verify package version compatibility with React Native 0.73.0
- Test on physical device early (simulator not supported)
- Ensure iOS capabilities are properly configured
- If version conflicts occur, consider forking and adapting package

### Risk 2: Model Download Size/Time
**Mitigation**:
- Show clear progress indicator
- Allow background download
- Resume interrupted downloads
- Consider offering smaller test model initially

### Risk 3: Translation Quality Issues
**Mitigation**:
- Strict prompt engineering
- Output validation (check for common failure patterns)
- User feedback mechanism (thumbs up/down)
- Consider fallback to larger model if quality unacceptable

### Risk 4: Performance on Device
**Mitigation**:
- Profile early and often
- Optimize model loading (lazy load)
- Use Metal acceleration (GPU)
- Consider model quantization options (4-bit → 3-bit if needed)

### Risk 5: iOS Build/Deployment Issues
**Mitigation**:
- ⚠️ **Cannot test on simulator** (llama.rn limitation)
- Must test on physical device from start
- Verify CocoaPods installation
- Check Xcode version compatibility
- Ensure iOS capabilities are enabled in Xcode project settings
- Test on iPhone 16 Pro early in development

---

## Success Criteria Checklist

- [ ] App runs fully offline (after initial model download)
- [ ] Model downloads and loads successfully
- [ ] Translation works end-to-end for multiple language pairs
- [ ] Notes persist correctly (survive app restart)
- [ ] Translation latency < 3s for paragraphs
- [ ] UI is responsive and intuitive
- [ ] Error states are handled gracefully
- [ ] App works on iPhone 16 Pro (physical device)
- [ ] No crashes during normal usage
- [ ] Memory usage is reasonable (< 500MB)

---

## Timeline Estimate

- **Phase 1**: Foundation & UI - 6-8 hours (Simulator)
- **Phase 2**: Storage & Notes - 6-8 hours (Simulator)
- **Phase 3**: Model Management - 6-8 hours (Device)
- **Phase 4**: LLM Integration - 12-16 hours (Device)
- **Phase 5**: Polish & Optimization - 10-12 hours (Device)

**Total**: 40-52 hours (approximately 1.5-2 weeks of focused development)

**Testing Strategy**:
- Phases 1-2: Test on iOS Simulator (faster iteration)
- Phases 3-5: Test on physical iPhone 16 Pro (required for file system and LLM)

---

## Next Steps

1. ✅ **Verified**: `llama.rn` package exists and is available
2. **Immediate**: Start **Phase 1** - Foundation & UI
   - Set up TypeScript and navigation
   - Build all UI screens with mock data
   - Test on iOS Simulator
3. **Parallel**: Source Qwen2.5-0.5B-Instruct GGUF model file
   - Check Hugging Face: `Qwen/Qwen2.5-0.5B-Instruct-GGUF`
   - Verify 4-bit quantization available
   - Get download URL and checksum (if available)
4. **After Phase 2**: Set up physical iPhone 16 Pro for testing
   - Phases 1-2 can use simulator
   - Phases 3-5 require physical device
5. **Proceed**: Follow phases sequentially
   - **Complete each phase fully** before moving to next
   - **Build and test** after each phase
   - **Verify success criteria** before proceeding

## Phase Summary

### Phase 1: Foundation & UI
**What you can test**: Complete UI with navigation, mock translation, mock notes storage
**Where to test**: iOS Simulator
**Success criteria**: App builds, all screens accessible, mock functionality works

### Phase 2: Storage & Notes
**What you can test**: Real database storage, notes persist across app restarts, search/filter
**Where to test**: iOS Simulator
**Success criteria**: Notes persist after app restart, full CRUD operations work

### Phase 3: Model Management
**What you can test**: Model download, file system operations, settings screen with real status
**Where to test**: Physical iPhone 16 Pro (recommended for file system testing)
**Success criteria**: Can download model, verify file exists, settings shows correct status

### Phase 4: LLM Integration
**What you can test**: Real LLM translation, end-to-end workflow
**Where to test**: Physical iPhone 16 Pro (required - llama.rn needs real hardware)
**Success criteria**: Translation works with real LLM, all features functional

### Phase 5: Polish & Optimization
**What you can test**: Error handling, UX polish, performance optimization
**Where to test**: Physical iPhone 16 Pro
**Success criteria**: Production-ready app, all edge cases handled

---

## Notes & Considerations

- This plan assumes `llama.rn` or equivalent package exists. If not, Phase 2 will require additional time for native module development.
- Model download should be tested on real device early (simulator may have different file system behavior).
- Consider adding analytics/logging for translation quality assessment.
- Future enhancements (speech-to-text, audio notes) are out of scope for initial implementation.
- Android support is not in scope but architecture should allow for future Android implementation.

---

## Appendix: File Structure Reference

```
appLLM/
├── src/
│   ├── screens/
│   │   ├── TranslateScreen.tsx
│   │   ├── NotesScreen.tsx
│   │   ├── NoteDetailScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/
│   │   ├── LLMService.ts
│   │   └── DatabaseService.ts
│   ├── components/
│   │   ├── LanguageSelector.tsx
│   │   ├── LoadingIndicator.tsx
│   │   └── ErrorMessage.tsx
│   ├── types/
│   │   ├── Note.ts
│   │   ├── Language.ts
│   │   └── LLMConfig.ts
│   ├── utils/
│   │   ├── fileSystem.ts
│   │   ├── modelDownload.ts
│   │   └── prompts.ts
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   └── context/
│       └── AppContext.tsx
├── App.tsx
├── tsconfig.json
├── package.json
└── ios/
    └── appLLM/
        └── (native modules)
```

---

*Document created: [Current Date]*
*Last updated: [Current Date]*


