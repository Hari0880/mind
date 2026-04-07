import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import AmbientBackground from './AmbientBackground';

// Emotion meta
const EMOTION_META = {
  anxiety:    { icon: '😰', light: 'bg-yellow-100 text-yellow-800', dark: 'bg-yellow-900/50 text-yellow-300', label: 'Anxiety'    },
  depression: { icon: '😔', light: 'bg-blue-100 text-blue-800',     dark: 'bg-blue-900/50 text-blue-300',     label: 'Depression' },
  stress:     { icon: '😤', light: 'bg-orange-100 text-orange-800', dark: 'bg-orange-900/50 text-orange-300', label: 'Stress'     },
  anger:      { icon: '😡', light: 'bg-red-100 text-red-800',       dark: 'bg-red-900/50 text-red-300',       label: 'Anger'      },
  loneliness: { icon: '🥺', light: 'bg-purple-100 text-purple-800', dark: 'bg-purple-900/50 text-purple-300', label: 'Loneliness' },
  joy:        { icon: '😊', light: 'bg-green-100 text-green-800',   dark: 'bg-green-900/50 text-green-300',   label: 'Joy'        },
  sadness:    { icon: '😢', light: 'bg-indigo-100 text-indigo-800', dark: 'bg-indigo-900/50 text-indigo-300', label: 'Sadness'    },
  neutral:    { icon: '😐', light: 'bg-gray-100 text-gray-700',     dark: 'bg-gray-700 text-gray-300',        label: 'Neutral'    },
  hopeful:    { icon: '🌟', light: 'bg-teal-100 text-teal-800',     dark: 'bg-teal-900/50 text-teal-300',     label: 'Hopeful'    },
  fear:       { icon: '😨', light: 'bg-yellow-100 text-yellow-900', dark: 'bg-yellow-900/50 text-yellow-200', label: 'Fear'       },
  disgust:    { icon: '😣', light: 'bg-orange-100 text-orange-900', dark: 'bg-orange-900/50 text-orange-200', label: 'Disgust'    },
  surprise:   { icon: '😲', light: 'bg-sky-100 text-sky-800',       dark: 'bg-sky-900/50 text-sky-300',       label: 'Surprise'   },
};
const getEmotionMeta = (e, isDark) => {
  const m = EMOTION_META[e?.toLowerCase()] || EMOTION_META.neutral;
  return { ...m, color: isDark ? m.dark : m.light };
};

// AI Provider configs
const AI_PROVIDERS = {
  claude: {
    id: 'claude', name: 'Claude (Anthropic)', icon: '🧠',
    badge: 'Built-in · No key needed', badgeColor: 'bg-emerald-100 text-emerald-700',
    description: 'Most advanced emotional intelligence. Full conversation memory. No API key needed.',
    requiresKey: false,
  },
  openai: {
    id: 'openai', name: 'ChatGPT (OpenAI)', icon: '🤖',
    badge: 'Free tier available', badgeColor: 'bg-blue-100 text-blue-700',
    description: 'GPT-4o-mini via your free OpenAI API key. Signup at platform.openai.com for free credits.',
    requiresKey: true, keyName: 'openai_api_key', keyPlaceholder: 'sk-...',
    keyLink: 'https://platform.openai.com/api-keys',
    keyGuide: 'Get free key at platform.openai.com',
  },
  gemini: {
    id: 'gemini', name: 'Gemini (Google)', icon: '✨',
    badge: 'Free forever', badgeColor: 'bg-purple-100 text-purple-700',
    description: 'Google Gemini 1.5 Flash — completely free, no credit card needed.',
    requiresKey: true, keyName: 'gemini_api_key', keyPlaceholder: 'AIza...',
    keyLink: 'https://aistudio.google.com/apikey',
    keyGuide: 'Get free key at aistudio.google.com',
  },
  groq: {
    id: 'groq', name: 'Groq (Ultra-fast)', icon: '⚡',
    badge: 'Free forever', badgeColor: 'bg-orange-100 text-orange-700',
    description: 'Llama 3 70B on Groq hardware — blazing fast, completely free.',
    requiresKey: true, keyName: 'groq_api_key', keyPlaceholder: 'gsk_...',
    keyLink: 'https://console.groq.com/keys',
    keyGuide: 'Get free key at console.groq.com',
  },
  local: {
    id: 'local', name: 'Local Backend (HuggingFace)', icon: '🏠',
    badge: 'Original · Always works', badgeColor: 'bg-gray-100 text-gray-700',
    description: 'Your existing MindMate backend with HuggingFace emotion detection.',
    requiresKey: false,
  },
};

// Storage helpers
const SK = 'mindmate_emotion_history';
const SK_KEYS = 'mindmate_api_keys';
const SK_PROVIDER = 'mindmate_ai_provider';
const SK_CONV = 'mindmate_conversation';

const loadHistory = (uid) => { try { const r = localStorage.getItem(`${SK}_${uid}`); return r ? JSON.parse(r) : []; } catch { return []; } };
const saveHistory = (uid, h) => { try { localStorage.setItem(`${SK}_${uid}`, JSON.stringify(h)); } catch {} };
const loadKeys = () => { try { const r = localStorage.getItem(SK_KEYS); return r ? JSON.parse(r) : {}; } catch { return {}; } };
const saveKeys = (k) => { try { localStorage.setItem(SK_KEYS, JSON.stringify(k)); } catch {} };
const loadProvider = () => { try { return localStorage.getItem(SK_PROVIDER) || 'claude'; } catch { return 'claude'; } };
const saveProvider = (p) => { try { localStorage.setItem(SK_PROVIDER, p); } catch {} };
const loadConversation = (uid) => { try { const r = localStorage.getItem(`${SK_CONV}_${uid}`); return r ? JSON.parse(r) : []; } catch { return []; } };
const saveConversation = (uid, c) => { try { localStorage.setItem(`${SK_CONV}_${uid}`, JSON.stringify(c.slice(-40))); } catch {} };

// Crisis detection
const CRISIS_KEYWORDS = ["suicide", "kill myself", "end my life", "want to die", "hurt myself", "self harm", "not worth living", "end it all"];
const detectCrisis = (msg) => CRISIS_KEYWORDS.some(k => msg.toLowerCase().includes(k));
const CRISIS_RESPONSE = `💙 I'm really concerned about what you just shared. Please know — you are not alone, and these feelings don't have to be permanent.\n\nPlease reach out for immediate support:\n• iCall (India): 9152987821\n• Vandrevala Foundation (India, 24/7): 1860-2662-345\n• Crisis Text Line: Text HOME to 741741\n• IASP Crisis Centres: https://www.iasp.info/resources/Crisis_Centres/\n\nI'm still right here with you. Would you like to talk more about what's been happening?`;

// System prompt builder
const buildSystemPrompt = (userName, emotionHistory) => {
  const recentEmotions = emotionHistory.slice(-10).map(h => h.emotion).join(', ');
  const emotionEntries = emotionHistory.reduce((a, h) => { a[h.emotion] = (a[h.emotion]||0)+1; return a; }, {});
  const dominantEmotion = Object.entries(emotionEntries).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'neutral';
  return `You are MindMate, a compassionate, deeply empathetic AI mental health companion. You are talking with ${userName}.

## Your Core Identity
- Warm, patient, non-judgmental, and genuinely caring
- Use evidence-based techniques: CBT, DBT, mindfulness, motivational interviewing
- Remember everything in this conversation and build on it naturally
- Notice emotional patterns across messages and respond holistically
- Never give generic responses — always personalized, always thoughtful
- Use a gentle, conversational tone — never clinical or robotic

## User's Emotional Context
- Recent emotions detected: ${recentEmotions || 'none yet'}
- Dominant pattern: ${dominantEmotion}
- Use this to be proactive and acknowledge patterns when helpful

## Response Guidelines
1. Always validate first before offering advice or techniques
2. Ask meaningful follow-up questions — dig deeper, don't accept surface answers
3. Use their words back to show you truly listened
4. Offer specific, actionable coping techniques when appropriate (grounding, breathing, journaling prompts)
5. Track conversation threads — if they mentioned something earlier, reference it naturally
6. Be honest — if something needs professional help, say so kindly
7. Celebrate small wins — notice and acknowledge progress

## Formatting
- Use short paragraphs, not walls of text
- Add 1-2 relevant emojis naturally, not forced
- Keep responses 100-250 words unless the situation calls for more
- End with a gentle, open question that invites continued sharing

## Boundaries
- You are a supportive companion, NOT a therapist or medical professional
- For crisis situations, always provide hotline numbers
- Never diagnose, prescribe, or replace professional care`;
};

// Emotion detection (rule-based for non-local)
const detectEmotion = (text) => {
  const t = text.toLowerCase();
  if (['anxi','worried','panic','nervous','overwhelm'].some(k=>t.includes(k))) return 'anxiety';
  if (['depress','hopeless','empty','numb','worthless'].some(k=>t.includes(k))) return 'depression';
  if (['sad','down','cry','grief','heartbroken'].some(k=>t.includes(k))) return 'sadness';
  if (['stress','burnout','pressure','exhaust'].some(k=>t.includes(k))) return 'stress';
  if (['angry','anger','frustrat','furious','mad','rage'].some(k=>t.includes(k))) return 'anger';
  if (['lonely','alone','isolated','no one'].some(k=>t.includes(k))) return 'loneliness';
  if (['happy','joy','great','wonderful','excited','grateful'].some(k=>t.includes(k))) return 'joy';
  if (['hope','better','forward','improving','progress'].some(k=>t.includes(k))) return 'hopeful';
  if (['scared','afraid','fear','terrif'].some(k=>t.includes(k))) return 'fear';
  return 'neutral';
};

// AI callers
const callClaude = async (convHistory, sysPrompt) => {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, system: sysPrompt, messages: convHistory }),
  });
  if (!res.ok) throw new Error(`Claude API error ${res.status}`);
  const data = await res.json();
  return data.content?.[0]?.text || "I'm here for you. Could you tell me more?";
};

const callOpenAI = async (convHistory, sysPrompt, apiKey) => {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'gpt-4o-mini', max_tokens: 1000, messages: [{ role: 'system', content: sysPrompt }, ...convHistory] }),
  });
  if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "I'm here for you.";
};

const callGemini = async (convHistory, sysPrompt, apiKey) => {
  const contents = convHistory.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system_instruction: { parts: [{ text: sysPrompt }] }, contents, generationConfig: { maxOutputTokens: 1000 } }),
  });
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm here for you.";
};

const callGroq = async (convHistory, sysPrompt, apiKey) => {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'llama3-70b-8192', max_tokens: 1000, messages: [{ role: 'system', content: sysPrompt }, ...convHistory] }),
  });
  if (!res.ok) throw new Error(`Groq error ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "I'm here for you.";
};

const callLocalBackend = async (message, userName, firebaseId) => {
  const res = await fetch('http://localhost:5000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, userName: userName || 'friend', firebaseId }),
  });
  if (!res.ok) throw new Error(`Backend error ${res.status}`);
  const data = await res.json();
  return { text: data.response, emotion: data.emotion, confidence: data.confidence };
};

// Main Component
const ChatbotPage = () => {
  const { userProfile, currentUser, logout } = useAuth();
  const { isDark, t } = useTheme();
  const userName = userProfile?.firstName || 'there';

  const [messages, setMessages] = useState([{
    id: 1,
    text: `Hello ${userName} 🌿 I'm MindMate, your personal mental wellness companion. I'm here to listen, support, and help you navigate whatever you're going through.\n\nHow are you feeling today?`,
    sender: 'bot', timestamp: new Date(), emotion: null,
  }]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [emotionHistory, setEmotionHistory] = useState([]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [error, setError] = useState('');
  const [activeProvider, setActiveProvider] = useState(() => loadProvider());
  const [apiKeys, setApiKeys] = useState(() => loadKeys());
  const [keyInputs, setKeyInputs] = useState({});
  const [keyVisible, setKeyVisible] = useState({});
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (currentUser?.uid) {
      setEmotionHistory(loadHistory(currentUser.uid));
      setConversationHistory(loadConversation(currentUser.uid));
    }
  }, [currentUser]);

  useEffect(() => {
    if (userProfile?.firstName) {
      setMessages(prev => [{
        ...prev[0],
        text: `Hello ${userProfile.firstName} 🌿 I'm MindMate, your personal mental wellness companion. I'm here to listen, support, and help you navigate whatever you're going through.\n\nHow are you feeling today?`
      }, ...prev.slice(1)]);
    }
  }, [userProfile]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  const addEmotionRecord = useCallback((emotion, message) => {
    if (!emotion) return;
    setEmotionHistory(prev => {
      const updated = [...prev, { emotion, message: message.slice(0, 80), timestamp: new Date().toISOString() }].slice(-100);
      if (currentUser?.uid) saveHistory(currentUser.uid, updated);
      return updated;
    });
  }, [currentUser]);

  const pushToConversation = useCallback((role, content) => {
    setConversationHistory(prev => {
      const updated = [...prev, { role, content }];
      if (currentUser?.uid) saveConversation(currentUser.uid, updated);
      return updated;
    });
  }, [currentUser]);

  const saveApiKey = (providerId, key) => {
    const provider = AI_PROVIDERS[providerId];
    const updated = { ...apiKeys, [provider.keyName]: key };
    setApiKeys(updated);
    saveKeys(updated);
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    setError('');
    setMessages(prev => [...prev, { id: Date.now(), text, sender: 'user', timestamp: new Date(), emotion: null }]);
    setInputMessage('');
    setIsTyping(true);

    if (detectCrisis(text)) {
      setTimeout(() => {
        setMessages(prev => [...prev, { id: Date.now()+1, text: CRISIS_RESPONSE, sender: 'bot', timestamp: new Date(), emotion: 'sadness', confidence: 1 }]);
        setIsTyping(false);
      }, 800);
      return;
    }

    const emotion = detectEmotion(text);
    addEmotionRecord(emotion, text);
    pushToConversation('user', text);

    const currentConvHistory = [...conversationHistory, { role: 'user', content: text }];
    const sysPrompt = buildSystemPrompt(userName, emotionHistory);

    try {
      let responseText = '';

      if (activeProvider === 'local') {
        const result = await callLocalBackend(text, userName, currentUser?.uid);
        responseText = result.text;
        setMessages(prev => [...prev, { id: Date.now()+1, text: responseText, sender: 'bot', timestamp: new Date(), emotion: result.emotion || emotion, confidence: result.confidence || 0.7, provider: 'local' }]);
      // } else if (activeProvider === 'claude') {
      //   responseText = await callClaude(currentConvHistory, sysPrompt);
      //   setMessages(prev => [...prev, { id: Date.now()+1, text: responseText, sender: 'bot', timestamp: new Date(), emotion, confidence: 0.9, provider: 'claude' }]);
      } else {
        const provider = AI_PROVIDERS[activeProvider];
        const key = apiKeys[provider.keyName];
        if (!key) throw new Error(`No API key for ${provider.name}. Click "AI Model" to add your free key.`);
        if (activeProvider === 'openai') responseText = await callOpenAI(currentConvHistory, sysPrompt, key);
        else if (activeProvider === 'gemini') responseText = await callGemini(currentConvHistory, sysPrompt, key);
        else if (activeProvider === 'groq') responseText = await callGroq(currentConvHistory, sysPrompt, key);
        setMessages(prev => [...prev, { id: Date.now()+1, text: responseText, sender: 'bot', timestamp: new Date(), emotion, confidence: 0.85, provider: activeProvider }]);
      }

      pushToConversation('assistant', responseText);
    } catch (err) {
      setError(err.message);
      try {
        const fb = await callLocalBackend(text, userName, currentUser?.uid);
        setMessages(prev => [...prev, { id: Date.now()+1, text: fb.text + '\n\n_(Fallback to local backend)_', sender: 'bot', timestamp: new Date(), emotion: fb.emotion || emotion, confidence: 0.6, provider: 'local' }]);
        pushToConversation('assistant', fb.text);
      } catch {
        setMessages(prev => [...prev, { id: Date.now()+1, text: "I'm having trouble connecting right now 💙 Please try again.", sender: 'bot', timestamp: new Date(), emotion: 'neutral' }]);
      }
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(inputMessage); }
  };

  const clearConversation = () => {
    if (window.confirm('Start a fresh conversation? Your emotion history will be kept.')) {
      setConversationHistory([]);
      if (currentUser?.uid) saveConversation(currentUser.uid, []);
      setMessages([{ id: Date.now(), sender: 'bot', timestamp: new Date(), emotion: null, text: `Hello again ${userName} 🌿 Fresh start! I'm here to listen. What's on your mind?` }]);
    }
  };

  const emotionCounts = emotionHistory.reduce((acc, r) => { acc[r.emotion] = (acc[r.emotion]||0)+1; return acc; }, {});
  const topEmotions = Object.entries(emotionCounts).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const total = emotionHistory.length;
  const recentMood = emotionHistory[emotionHistory.length-1]?.emotion;

  const bg = isDark ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-slate-900' : 'bg-gradient-to-br from-emerald-50 via-sky-50 to-purple-50';
  const card = isDark ? 'bg-gray-800/80 border border-gray-700' : 'bg-white/80 backdrop-blur-md border border-white/30';
  const txt = isDark ? 'text-gray-100' : 'text-gray-800';
  const txt2 = isDark ? 'text-gray-400' : 'text-gray-500';
  const navBtn = `px-3 py-2 text-sm rounded-lg transition-all ${isDark ? 'text-gray-300 hover:text-white bg-gray-700/60 hover:bg-gray-700' : 'text-gray-600 hover:text-gray-800 bg-white/80 hover:bg-white'}`;
  const msgAreaBg = isDark ? 'bg-gray-900/40' : 'bg-gray-50/30';
  const botBubble = isDark ? 'bg-gray-700 text-gray-100 border border-gray-600' : 'bg-white text-gray-800 border border-gray-100 shadow-sm';
  const statCard = isDark ? 'bg-gray-700' : 'bg-white shadow-sm';
  const histRow = isDark ? 'bg-gray-700/60' : 'bg-gray-50';
  const inputBorder = isDark ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-500' : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400';

  const currentProviderInfo = AI_PROVIDERS[activeProvider];

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-500 ${bg}`}>
      <AmbientBackground />

      {/* Header */}
      <div className="relative z-10 p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <Link to="/" className={`inline-flex items-center text-sm transition-colors ${isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-800'}`}>
            <span className="mr-1">←</span> {t.home || 'Home'}
          </Link>
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <button onClick={() => { setShowAISettings(!showAISettings); setShowAnalytics(false); }}
              className={`${navBtn} ${showAISettings ? (isDark ? '!bg-purple-900/60 !text-purple-300' : '!bg-purple-100 !text-purple-700') : ''}`}>
              🤖 AI Model
            </button>
            <button onClick={() => { setShowAnalytics(!showAnalytics); setShowAISettings(false); }} className={navBtn}>
              📊 {showAnalytics ? (t.chat || 'Chat') : (t.analytics || 'Analytics')}
            </button>
            <Link to="/settings" className={navBtn}>⚙️</Link>
            <span className={`text-sm font-medium hidden sm:block ${txt}`}>{userProfile?.firstName}</span>
            <button onClick={logout} className={navBtn}>{t.logout || 'Logout'}</button>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 pb-8">

        {error && (
          <div className={`mb-4 p-3 rounded-xl text-xs leading-relaxed flex items-start justify-between ${isDark ? 'bg-amber-900/40 border border-amber-700 text-amber-300' : 'bg-amber-50 border border-amber-200 text-amber-700'}`}>
            <span>⚠️ {error}</span>
            <button onClick={() => setError('')} className="ml-2 opacity-60 hover:opacity-100">✕</button>
          </div>
        )}

        {/* AI Settings Panel */}
        {showAISettings && (
          <div className={`mb-6 rounded-2xl shadow-xl overflow-hidden ${card}`}>
            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-5 text-white">
              <h2 className="text-lg font-semibold">🤖 Choose Your AI Model</h2>
              <p className="text-white/80 text-sm mt-1">All options are free. Claude is built-in — no key needed. Others need a free API key.</p>
            </div>
            <div className="p-5 space-y-3">
              {Object.values(AI_PROVIDERS).map((provider) => {
                const isActive = activeProvider === provider.id;
                const hasKey = !provider.requiresKey || !!apiKeys[provider.keyName];
                return (
                  <div key={provider.id} className={`rounded-xl border-2 transition-all ${isActive ? (isDark ? 'border-purple-500 bg-purple-900/20' : 'border-purple-400 bg-purple-50') : (isDark ? 'border-gray-600 bg-gray-700/40 hover:border-gray-500' : 'border-gray-200 bg-gray-50/80 hover:border-gray-300')}`}>
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1">
                          <span className="text-2xl">{provider.icon}</span>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`font-semibold text-sm ${txt}`}>{provider.name}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${provider.badgeColor}`}>{provider.badge}</span>
                              {isActive && <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">✓ Active</span>}
                            </div>
                            <p className={`text-xs mt-1 ${txt2}`}>{provider.description}</p>
                          </div>
                        </div>
                        <button onClick={() => { setActiveProvider(provider.id); saveProvider(provider.id); }}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${isActive ? 'bg-purple-500 text-white' : (isDark ? 'bg-gray-600 text-gray-200 hover:bg-gray-500' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200')}`}>
                          {isActive ? 'Selected' : 'Use This'}
                        </button>
                      </div>
                      {provider.requiresKey && (
                        <div className="mt-3 space-y-2">
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <input
                                type={keyVisible[provider.id] ? 'text' : 'password'}
                                value={keyInputs[provider.id] ?? (apiKeys[provider.keyName] || '')}
                                onChange={e => setKeyInputs(prev => ({ ...prev, [provider.id]: e.target.value }))}
                                placeholder={provider.keyPlaceholder}
                                className={`w-full px-3 py-2 text-xs rounded-lg border pr-8 ${inputBorder}`}
                              />
                              <button onClick={() => setKeyVisible(prev => ({ ...prev, [provider.id]: !prev[provider.id] }))}
                                className={`absolute right-2 top-1/2 -translate-y-1/2 text-xs ${txt2}`}>
                                {keyVisible[provider.id] ? '🙈' : '👁'}
                              </button>
                            </div>
                            <button onClick={() => { const k = keyInputs[provider.id]?.trim(); if (k) { saveApiKey(provider.id, k); setKeyInputs(prev => ({ ...prev, [provider.id]: '' })); } }}
                              className="px-3 py-2 text-xs rounded-lg bg-green-500 text-white hover:bg-green-600 font-medium">Save</button>
                          </div>
                          <div className="flex items-center justify-between">
                            <a href={provider.keyLink} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:text-blue-600 underline">🔑 {provider.keyGuide}</a>
                            {hasKey && <span className="text-xs text-green-600">✓ Key saved</span>}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div className={`text-xs rounded-lg p-3 ${isDark ? 'bg-gray-700/60 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
                🔒 API keys are stored locally in your browser only and are never sent to MindMate servers.
              </div>
            </div>
          </div>
        )}

        {/* Analytics Panel */}
        {showAnalytics && !showAISettings && (
          <div className={`rounded-2xl shadow-xl overflow-hidden ${card}`}>
            <div className="bg-gradient-to-r from-healing-400 to-nature-400 p-6 text-white">
              <h2 className="text-xl font-semibold">📊 {t.analytics || 'Analytics'}</h2>
              <p className="text-white/80 text-sm mt-1">Your emotional journey tracked over time</p>
            </div>
            <div className="p-6 space-y-6">
              {total === 0 ? (
                <div className={`text-center py-16 ${txt2}`}>
                  <span className="text-5xl mb-4 block">🌱</span>
                  <p className="font-medium">{t.noData || 'No data yet'}</p>
                  <p className="text-sm mt-1">{t.noDataSub || 'Start chatting to track your emotions'}</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-4">
                    <div className={`${statCard} rounded-xl p-4 text-center`}><p className="text-3xl font-bold text-healing-500">{total}</p><p className={`text-xs mt-1 ${txt2}`}>Sessions Tracked</p></div>
                    <div className={`${statCard} rounded-xl p-4 text-center`}><p className="text-3xl">{getEmotionMeta(recentMood,isDark).icon}</p><p className={`text-xs mt-1 ${txt2}`}>Latest Mood</p></div>
                    <div className={`${statCard} rounded-xl p-4 text-center`}><p className="text-3xl font-bold text-nature-500">{Object.keys(emotionCounts).length}</p><p className={`text-xs mt-1 ${txt2}`}>Emotion Types</p></div>
                  </div>
                  <div className={`${statCard} rounded-xl p-5`}>
                    <h3 className={`font-semibold mb-4 ${txt}`}>Emotion Breakdown</h3>
                    <div className="space-y-3">
                      {topEmotions.map(([emotion, count]) => {
                        const meta = getEmotionMeta(emotion, isDark);
                        const pct = Math.round((count/total)*100);
                        return (
                          <div key={emotion}>
                            <div className="flex items-center justify-between mb-1">
                              <span className={`text-sm ${txt}`}>{meta.icon} {meta.label}</span>
                              <span className={`text-sm font-medium ${txt2}`}>{count}x ({pct}%)</span>
                            </div>
                            <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-600' : 'bg-gray-100'}`}>
                              <div className="h-full bg-gradient-to-r from-healing-400 to-nature-400 rounded-full transition-all duration-700" style={{width:`${pct}%`}} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className={`${statCard} rounded-xl p-5`}>
                    <h3 className={`font-semibold mb-4 ${txt}`}>Recent History</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {[...emotionHistory].reverse().slice(0,15).map((rec, i) => {
                        const meta = getEmotionMeta(rec.emotion, isDark);
                        return (
                          <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${histRow}`}>
                            <span className="text-xl mt-0.5">{meta.icon}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${meta.color}`}>{meta.label}</span>
                                <span className={`text-xs ${txt2}`}>{new Date(rec.timestamp).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
                              </div>
                              <p className={`text-sm truncate ${txt2}`}>{rec.message}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="text-center">
                    <button onClick={()=>{if(window.confirm('Clear all emotion history?')){setEmotionHistory([]);if(currentUser?.uid)saveHistory(currentUser.uid,[]);}}} className={`text-xs hover:text-red-500 transition-colors ${txt2}`}>Clear History</button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Chat Panel */}
        {!showAnalytics && !showAISettings && (
          <div className={`rounded-2xl shadow-xl overflow-hidden ${card}`}>
            {/* Header */}
            <div className="bg-gradient-to-r from-healing-400 to-nature-400 p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-11 h-11 bg-white/20 rounded-full flex items-center justify-center text-2xl">🌿</div>
                  <div>
                    <h2 className="text-lg font-semibold">MindMate AI</h2>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
                      <p className="text-white/80 text-xs">
                        {currentProviderInfo.icon} {currentProviderInfo.name}
                        {conversationHistory.length > 0 && ` · ${Math.floor(conversationHistory.length/2)} msg memory`}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {recentMood && (
                    <div className="text-right hidden sm:block">
                      <p className="text-white/70 text-xs">Current Mood</p>
                      <p className="text-sm font-medium">{getEmotionMeta(recentMood,isDark).icon} {getEmotionMeta(recentMood,isDark).label}</p>
                    </div>
                  )}
                  {conversationHistory.length > 2 && (
                    <button onClick={clearConversation} className="text-xs px-2 py-1 bg-white/20 hover:bg-white/30 rounded-lg transition-all">🔄 New</button>
                  )}
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className={`h-[480px] overflow-y-auto p-5 space-y-4 ${msgAreaBg}`}>
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender==='user'?'justify-end':'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-2xl flex flex-col gap-1 ${msg.sender==='user'?'items-end':'items-start'}`}>
                    {msg.sender==='bot' && msg.emotion && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getEmotionMeta(msg.emotion,isDark).color}`}>
                          {getEmotionMeta(msg.emotion,isDark).icon} {getEmotionMeta(msg.emotion,isDark).label}
                          {msg.confidence ? ` · ${Math.round(msg.confidence*100)}%` : ''}
                        </span>
                        {msg.provider && (
                          <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-500'}`}>
                            {AI_PROVIDERS[msg.provider]?.icon} {AI_PROVIDERS[msg.provider]?.name?.split(' ')[0]}
                          </span>
                        )}
                      </div>
                    )}
                    <div className={`px-4 py-3 rounded-2xl ${msg.sender==='user' ? 'bg-gradient-to-r from-healing-400 to-nature-400 text-white rounded-br-sm' : `${botBubble} rounded-bl-sm`}`}>
                      <p className="text-sm whitespace-pre-line leading-relaxed">{msg.text}</p>
                      <p className={`text-xs mt-1.5 ${msg.sender==='user'?'text-white/70':txt2}`}>{new Date(msg.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className={`px-4 py-3 rounded-2xl rounded-bl-sm ${botBubble}`}>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-healing-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-healing-400 rounded-full animate-bounce" style={{animationDelay:'0.15s'}} />
                      <div className="w-2 h-2 bg-healing-400 rounded-full animate-bounce" style={{animationDelay:'0.3s'}} />
                      <span className={`text-xs ml-1 ${txt2}`}>{currentProviderInfo.icon} thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className={`p-5 border-t ${isDark?'border-gray-700 bg-gray-800/50':'border-gray-100 bg-white/50'}`}>
              <div className="flex space-x-3 items-end">
                <textarea
                  value={inputMessage}
                  onChange={e => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Share what's on your mind... (Enter to send, Shift+Enter for new line)"
                  rows={2}
                  className={`flex-1 px-4 py-3 border rounded-xl text-sm transition-all focus:ring-2 focus:ring-healing-400 focus:border-transparent resize-none ${inputBorder}`}
                  disabled={isTyping}
                />
                <button onClick={() => sendMessage(inputMessage)} disabled={!inputMessage.trim()||isTyping}
                  className="healing-button disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm h-fit">
                  Send
                </button>
              </div>
              <p className={`text-xs mt-2 ${txt2}`}>
                Using {currentProviderInfo.icon} {currentProviderInfo.name} ·{' '}
                <button onClick={() => setShowAISettings(true)} className="underline hover:text-blue-500">Switch AI</button>
                {conversationHistory.length > 0 && ` · ${Math.floor(conversationHistory.length/2)} messages remembered`}
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        {!showAnalytics && !showAISettings && (
          <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { emoji:'😔', label:'Feeling Down',   msg:"I feel really sad and down today and I'm not sure why. Everything feels heavy." },
              { emoji:'😰', label:'Anxious',         msg:"I feel very anxious and worried. My mind won't stop racing and I can't calm down." },
              { emoji:'😴', label:"Can't Sleep",     msg:"I've been having trouble sleeping lately. My thoughts keep me up and I'm exhausted." },
              { emoji:'🧘', label:'Overwhelmed',     msg:"I feel so stressed and overwhelmed with everything. I don't know where to start." },
            ].map(({emoji, label, msg}) => (
              <button key={label} onClick={() => sendMessage(msg)} disabled={isTyping}
                className={`p-4 rounded-xl text-center hover:scale-105 transition-all duration-300 disabled:opacity-50 ${card}`}>
                <span className="text-2xl mb-1 block">{emoji}</span>
                <span className={`text-xs font-medium ${txt}`}>{label}</span>
              </button>
            ))}
          </div>
        )}

        <div className={`text-center mt-6 text-xs italic ${txt2}`}>
          MindMate is a supportive companion, not a replacement for professional mental health care. If you are in crisis, please contact a helpline.
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
