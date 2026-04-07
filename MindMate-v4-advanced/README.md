# 🌿 MindMate — AI Mental Health Chatbot (FREE Version)

**100% free — no API key, no paid services, no cost.**

Uses HuggingFace's `emotion-english-distilroberta-base` model locally for emotion detection and a curated response library for empathetic replies.

---

## 🚀 How to Run

### Terminal 1 — Start the backend
```bash
# Install Python AI dependencies (first time only — downloads ~300MB HuggingFace model)
cd backend/ai_engine
pip install transformers torch sentencepiece
cd ../..

# Install Node deps
cd backend && npm install

# Start backend
node src/server.js
# → 🌿 MindMate backend running on http://localhost:5000
# → First run downloads the HuggingFace model, cached after that
```

### Terminal 2 — Start the frontend
```bash
npm install   # first time only
npm start
# → Opens http://localhost:3000
```

---

## 🧠 How the AI Works (Free)

```
User message
    ↓
emotion_model.py  (HuggingFace j-hartmann/emotion-english-distilroberta-base)
    → detects: sadness / anger / fear / joy / anxiety / depression / stress / etc.
    ↓
response_model.py  (curated response library — 4 responses per emotion)
    → picks an empathetic, relevant response
    ↓
Frontend displays response with emotion badge + confidence %
    ↓
localStorage stores emotion history → Analytics Dashboard
```

---

## 📊 Features

| Feature | Status |
|---------|--------|
| Firebase Auth (email + Google) | ✅ |
| HuggingFace emotion detection | ✅ FREE |
| Curated empathetic responses (9 emotions × 4 responses) | ✅ FREE |
| Crisis resource detection | ✅ FREE |
| Emotion Analytics Dashboard | ✅ FREE |
| Emotion history (localStorage) | ✅ FREE |
| No API key needed | ✅ |
| Works offline after first model download | ✅ |

---

## 💡 Works Even Without the Backend

If the backend isn't running, the frontend automatically falls back to built-in keyword responses — so the app is never completely broken.

---

## 🆘 Crisis Resources (Auto-detected)

- iCall (India): 9152987821
- Vandrevala Foundation: 1860-2662-345
- Crisis Text Line: Text HOME to 741741

> MindMate is an AI support tool — not a substitute for professional mental health care.
