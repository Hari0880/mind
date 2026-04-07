# MindMate v4 — Upgrade Notes

## What's New in v4 (Advanced AI Edition)

### 🧠 Advanced AI Integration
The chatbot now supports **5 different AI providers**, all free:

| Provider | Model | How to get key |
|----------|-------|---------------|
| **Claude (Built-in)** | claude-sonnet | No key needed — works instantly |
| **ChatGPT** | gpt-4o-mini | Free key at platform.openai.com |
| **Gemini** | gemini-1.5-flash | Free key at aistudio.google.com (no card) |
| **Groq** | llama3-70b | Free key at console.groq.com (no card) |
| **Local HuggingFace** | Original backend | No key needed |

### 💬 Continuous Conversation Memory
- Full conversation history is sent with every message (up to 40 turns)
- AI remembers everything you said earlier in the chat
- Context is saved to localStorage — persists across page refreshes
- "🔄 New Chat" button to start fresh while keeping emotion history

### 🎯 Advanced System Prompt
- Personalized with your name and recent emotion patterns
- AI uses evidence-based therapy techniques (CBT, DBT, mindfulness)
- AI references earlier parts of the conversation naturally
- Specific, actionable coping techniques (not generic responses)

### 🔑 API Key Management
- Add API keys in the "🤖 AI Model" panel
- Keys stored locally in your browser only (never sent to our servers)
- Show/hide key toggle for security
- Per-provider key status indicator

### 🛡️ Smart Fallback System
1. Try the selected AI provider
2. If it fails, fall back to local HuggingFace backend
3. Show the error + which fallback was used

### 📝 Multi-line Input
- Textarea replaces single-line input
- `Enter` to send, `Shift+Enter` for new line

## Files Changed
- `src/components/ChatbotPage.js` — complete rewrite with AI integration

## Files Unchanged  
- All backend files (still needed for emotion detection + history storage)
- All auth/theme/context files
- All other components

## Running
Same as v3 — no new dependencies required.
```bash
cd backend && node src/server.js
cd .. && npm start
```
