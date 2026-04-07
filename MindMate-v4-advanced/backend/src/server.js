/**
 * MindMate Backend — 100% FREE, no API key needed
 * MongoDB Atlas: mongodb+srv://mindmate:mindmate123@minmatecluster.5us7jet.mongodb.net/mindmate
 */

require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const mongoose  = require('mongoose');
const { spawn } = require('child_process');
const path      = require('path');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));

// ── MongoDB Atlas connection ────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI ||
  'mongodb+srv://mindmate:mindmate123@minmatecluster.5us7jet.mongodb.net/mindmate?retryWrites=true&w=majority';

mongoose.connect(MONGO_URI, {
  serverSelectionTimeoutMS: 8000,
  socketTimeoutMS: 45000,
})
  .then(() => console.log('✅ MongoDB Atlas connected'))
  .catch(err => console.error('❌ MongoDB connection failed:', err.message));

mongoose.connection.on('disconnected', () => console.log('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected',  () => console.log('✅ MongoDB reconnected'));

// ── Schemas ────────────────────────────────────────────────────────────────
const chatSchema = new mongoose.Schema({
  userId:     { type: String, required: true, index: true },
  message:    { type: String, required: true },
  emotion:    { type: String, default: 'neutral',
                enum: ['anxiety','depression','stress','anger','loneliness','joy','sadness',
                       'neutral','hopeful','fear','disgust','surprise'] },
  confidence: { type: Number, default: 0, min: 0, max: 1 },
  response:   { type: String, required: true },
  timestamp:  { type: Date, default: Date.now },
});
chatSchema.index({ userId: 1, timestamp: -1 });
const Chat = mongoose.model('Chat', chatSchema);

const sessionSchema = new mongoose.Schema({
  userId:      { type: String, required: true, unique: true, index: true },
  totalChats:  { type: Number, default: 0 },
  lastSeen:    { type: Date,   default: Date.now },
  language:    { type: String, default: 'en' },
  theme:       { type: String, default: 'light' },
});
const Session = mongoose.model('Session', sessionSchema);

// ── Python runner ──────────────────────────────────────────────────────────
const runPython = (script, data) => new Promise((resolve, reject) => {
  const proc = spawn('python3', [path.join(__dirname, '../ai_engine', script), JSON.stringify(data)]);
  let out = '', err = '';
  proc.stdout.on('data', d => { out += d.toString(); });
  proc.stderr.on('data', d => { err += d.toString(); });
  proc.on('close', code => {
    if (code !== 0) return reject(new Error(err || `${script} exited ${code}`));
    try { resolve(JSON.parse(out.trim())); }
    catch { reject(new Error(`Bad JSON from ${script}: ${out}`)); }
  });
  proc.on('error', e => reject(new Error(`Failed to start ${script}: ${e.message}`)));
  setTimeout(() => { proc.kill(); reject(new Error(`${script} timed out after 30s`)); }, 30000);
});

// ── POST /api/chat ─────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { message, firebaseId, userName } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ error: 'message is required' });
  }

  try {
    // 1. Emotion detection
    const emotionResult = await runPython('emotion_model.py', { message });

    // 2. Response generation
    const responseResult = await runPython('response_model.py', {
      message,
      emotion:  emotionResult.emotion,
      userName: userName || 'friend',
    });

    // 3. Save to MongoDB Atlas (if user is authenticated)
    if (firebaseId && mongoose.connection.readyState === 1) {
      await Promise.all([
        new Chat({
          userId:     firebaseId,
          message,
          emotion:    emotionResult.emotion,
          confidence: emotionResult.confidence,
          response:   responseResult.response,
        }).save(),
        Session.findOneAndUpdate(
          { userId: firebaseId },
          { $inc: { totalChats: 1 }, $set: { lastSeen: new Date() } },
          { upsert: true, new: true }
        ),
      ]);
    }

    res.json({
      emotion:    emotionResult.emotion,
      confidence: emotionResult.confidence,
      response:   responseResult.response,
      timestamp:  new Date(),
    });

  } catch (err) {
    console.error('❌ /api/chat error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/history/:userId ───────────────────────────────────────────────
app.get('/api/history/:userId', async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const records = await Chat
      .find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .select('-__v');
    const total = await Chat.countDocuments({ userId: req.params.userId });
    res.json({ records, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/analytics/:userId ─────────────────────────────────────────────
app.get('/api/analytics/:userId', async (req, res) => {
  try {
    const records = await Chat
      .find({ userId: req.params.userId })
      .select('emotion timestamp')
      .sort({ timestamp: 1 });

    const counts = records.reduce((acc, r) => {
      acc[r.emotion] = (acc[r.emotion] || 0) + 1;
      return acc;
    }, {});

    // Group by date (last 30 days)
    const byDate = records.reduce((acc, r) => {
      const date = r.timestamp.toISOString().split('T')[0];
      if (!acc[date]) acc[date] = {};
      acc[date][r.emotion] = (acc[date][r.emotion] || 0) + 1;
      return acc;
    }, {});

    const session = await Session.findOne({ userId: req.params.userId });

    res.json({
      total:        records.length,
      emotionCounts: counts,
      byDate,
      totalChats:   session?.totalChats || records.length,
      lastSeen:     session?.lastSeen,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/session/:userId — save theme/language preference ────────────
app.patch('/api/session/:userId', async (req, res) => {
  try {
    const { language, theme } = req.body;
    const session = await Session.findOneAndUpdate(
      { userId: req.params.userId },
      { $set: { language, theme, lastSeen: new Date() } },
      { upsert: true, new: true }
    );
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/history/:userId ────────────────────────────────────────────
app.delete('/api/history/:userId', async (req, res) => {
  try {
    const result = await Chat.deleteMany({ userId: req.params.userId });
    res.json({ deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /health ────────────────────────────────────────────────────────────
app.get('/health', async (_, res) => {
  const dbState = ['disconnected','connected','connecting','disconnecting'];
  res.json({
    status:    'ok',
    mode:      'FREE — no API key required',
    ai:        'HuggingFace j-hartmann/emotion-english-distilroberta-base',
    db:        dbState[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date(),
  });
});

// ── Start ──────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🌿 MindMate backend  →  http://localhost:${PORT}`);
  console.log('✅ Mode  : FREE (no Anthropic key needed)');
  console.log('🧠 AI    : HuggingFace emotion model + curated responses');
  console.log('🗄️  DB    : MongoDB Atlas (mindmate cluster)\n');
});
