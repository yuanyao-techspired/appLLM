# On-Device LLM Translation & Notes App

## Purpose
Build a **React Native iOS demo app** that runs a **fully on-device LLM** for translation and note-taking on **iPhone 16 Pro**, with no network dependency after initial setup. The goal is to validate feasibility, performance, UX, and integration risk of embedding an open-weight LLM directly inside a consumer app.

The chosen path prioritizes:
- Proven tooling
- Long-term maintainability
- Minimal platform lock-in
- Clear upgrade paths

---

## High-Level Architecture

**Stack overview**:

- **UI:** React Native (TypeScript)
- **LLM Runtime:** llama.cpp via `llama.rn`
- **Model:** Qwen2.5-0.5B-Instruct (GGUF, 4-bit)
- **Storage:** SQLite (notes metadata) + filesystem (model + optional audio)
- **Platform:** iOS (iPhone 16 Pro)


```
┌────────────────────────────┐
│        React Native UI     │
│  (Translate / Notes /     │
│   Settings)                │
└─────────────┬──────────────┘
              │
              ▼
┌────────────────────────────┐
│      LLMService (JS)       │
│  - initModel()             │
│  - translate()             │
│  - generate()              │
└─────────────┬──────────────┘
              │
              ▼
┌────────────────────────────┐
│   Native LLM Runtime       │
│   llama.cpp (llama.rn)     │
│   GGUF Qwen Model          │
└─────────────┬──────────────┘
              │
              ▼
┌────────────────────────────┐
│ Local Storage              │
│ - SQLite (notes)           │
│ - Filesystem (model)       │
└────────────────────────────┘
```

---

## Model Choice

### Selected Model
**Qwen2.5-0.5B-Instruct (GGUF, 4-bit quantized)**

**Rationale**:
- Small enough for reliable mobile inference
- General-purpose instruction following
- Acceptable translation quality with constrained prompting
- Fast token generation and manageable battery impact

This model is used strictly as a **deterministic transformer**, not a creative assistant.

---

## Runtime Choice

### llama.cpp via `llama.rn`

**Why llama.cpp**:
- De facto standard for local inference of open LLMs
- Supports GGUF (portable, stable inference format)
- Strong ARM + Metal optimization
- Large ecosystem and active maintenance

**Why `llama.rn`**:
- Native bridge already implemented
- Avoids writing Objective‑C++ glue code from scratch
- Proven in real RN mobile apps

This runtime layer is intentionally isolated behind a JS abstraction so it can be swapped later.

---

## Core App Modules

### 1. UI Layer (React Native)

**Screens**:
- **Translate**
  - Text input
  - Source / target language selectors
  - Translate button
  - Output view
  - Save-to-notes action

- **Notes**
  - List of saved translations
  - Search / filter by language

- **Note Detail**
  - Original text
  - Translated text
  - Regenerate (LLM)
  - Copy / export

- **Settings**
  - Model status (downloaded / not)
  - Model size / quantization
  - Reset model


### 2. LLMService (TypeScript)

This is the **most important abstraction**.

Responsibilities:
- Initialize native runtime
- Load model
- Run prompts
- Enforce output constraints

Public API:
- `initModel(): Promise<void>`
- `translate(text, sourceLang, targetLang): Promise<string>`
- `generate(prompt): Promise<string>`

All UI code talks only to this service.

---

## Prompting Strategy (Translation)

LLMs must be **hard-constrained** for translation.

Example structure:

```
You are a translation engine.
Translate the following text from {SOURCE} to {TARGET}.
Return only the translated text. Do not add commentary.

Text:
"""
{INPUT}
"""
```

This keeps output deterministic and avoids creative drift.

---

## Data Storage

### Notes
- SQLite table
  - id
  - createdAt
  - sourceLanguage
  - targetLanguage
  - originalText
  - translatedText

### Model Storage
- Downloaded on first run
- Stored in Application Support directory
- Path passed to llama.cpp runtime

Bundling the model inside the IPA is avoided to keep build size reasonable.

---

## Model Delivery Flow

1. App launches
2. Check for model presence
3. If missing:
   - Prompt user
   - Download model file
4. Verify checksum
5. Load model into runtime

This flow mirrors real-world on-device AI apps.

---

## Performance Expectations (iPhone 16 Pro)

- Model load: a few seconds (once per app session)
- Translation latency:
  - Short text: < 1s
  - Paragraph: 1–3s
- Battery impact: moderate but acceptable for demo use

Streaming output can be added later but is not required for validation.

---

## Risks & Mitigations

### Runtime churn
- Mitigation: pin llama.cpp + llama.rn versions

### Model drift
- Mitigation: lock GGUF version and quantization

### Translation quality
- Mitigation: strict prompting + output validation

### App size
- Mitigation: download model post-install

---

## Future Upgrade Paths

- Swap Qwen2.5-0.5B → Qwen2.5-1.5B for better quality
- Replace llama.cpp with MLC if needed
- Add Apple Foundation Models as optional backend
- Add speech-to-text and audio notes

All upgrades are isolated behind `LLMService`.

---

## Implementation Phases

### Phase 1 – Skeleton
- RN app scaffold
- UI screens
- Local storage

### Phase 2 – LLM Integration
- llama.rn setup
- Model download
- Translation prompt

### Phase 3 – Polish
- Error handling
- Settings screen
- Performance tuning

---

## Success Criteria

- App runs fully offline
- Translation works end-to-end
- Model inference runs locally on iPhone
- Notes persist correctly
- Latency is acceptable for demo use

---

## Summary

This architecture deliberately favors **boring, proven tooling** over experimental stacks. Using **Qwen2.5-0.5B + llama.cpp** provides the clearest signal on whether embedded open-weight LLMs are viable inside consumer mobile apps today.

Once this works, scaling up capability is a product decision — not a technical blocker.

