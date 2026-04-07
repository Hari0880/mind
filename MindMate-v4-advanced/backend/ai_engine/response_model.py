#!/usr/bin/env python3
"""
MindMate — Response Generation Engine (FREE, no API key)
Uses a curated library of empathetic mental health responses
selected based on detected emotion. No paid API required.
"""

import sys
import json
import random

# ── Crisis override ───────────────────────────────────────────────────────────
CRISIS_KEYWORDS = [
    "suicide", "kill myself", "end my life", "want to die",
    "hurt myself", "self harm", "not worth living", "end it all"
]

# ── Empathy prefix per emotion ────────────────────────────────────────────────
EMPATHY_PREFIX = {
    "sadness":    "I'm really sorry you're feeling this way. You're not alone in this. ",
    "anger":      "It sounds like you're dealing with some really strong emotions right now. ",
    "fear":       "That sounds genuinely scary, and your feelings make complete sense. ",
    "anxiety":    "I can hear that anxiety is weighing on you right now. ",
    "joy":        "It's so good to hear you're feeling positive! ",
    "disgust":    "I understand something is really bothering you right now. ",
    "surprise":   "That sounds like a lot to process all at once. ",
    "neutral":    "I'm here to listen and support you. ",
    "depression": "I'm really glad you reached out. ",
    "stress":     "That sounds like a lot to carry right now. ",
    "loneliness": "Loneliness can be one of the most painful feelings. ",
    "hopeful":    "It's really encouraging to sense some hope in what you're sharing. ",
}

# ── Curated response library — 4 per emotion ─────────────────────────────────
RESPONSES = {
    "sadness": [
        "Sadness can feel really heavy, like carrying something invisible. Would you like to share more about what's weighing on you? Sometimes just putting it into words can help lighten the load a little.\n\n💙 I'm right here with you.",
        "It's okay to not be okay. What you're feeling is valid. Is there something specific that has been making you feel this way, or does it feel more like a general heaviness?\n\n🌿 Take your time.",
        "I hear you. Sadness has a way of making everything feel distant and grey. One small thing that can help is to be gentle with yourself — what's one kind thing you could do for yourself today?\n\n💙 You deserve care.",
        "You're not alone in feeling this way. Many people go through seasons of deep sadness. Have you been able to talk to anyone you trust about how you've been feeling?\n\n🌸 Reaching out is a brave step.",
    ],
    "anger": [
        "Anger often shows up when something important to us has been hurt or threatened. What's the situation that's been making you feel this way?\n\n🌊 Your feelings are valid.",
        "I hear that you're feeling frustrated and angry. That's a completely valid response. Sometimes taking a few slow, deep breaths before reacting can create just enough space to choose how you want to respond.\n\n🌿 You've got this.",
        "Your feelings are real and they matter. Anger can sometimes be a signal that a boundary has been crossed. What do you think is underneath this feeling for you?\n\n🌊 I'm listening.",
        "It's okay to feel angry. What would help you feel heard and understood right now? Sometimes just naming it out loud takes away some of its power.\n\n🌿 I'm here with you.",
    ],
    "fear": [
        "Fear can be really overwhelming, especially when it feels like it's taking over. Can you tell me more about what's been worrying you? Naming a fear is the first step to facing it.\n\n🌿 You're braver than you know.",
        "Anxiety and fear are exhausting to carry around. One thing that can help in the moment is grounding — try naming 5 things you can see, 4 you can touch, 3 you can hear. Would you like to try that together?\n\n🌿 I'm right here.",
        "That sounds really hard to sit with. You're not alone. What feels most frightening to you right now? Let's break it down together.\n\n🌿 One step at a time.",
        "When fear takes hold, everything can feel uncertain. Remember that you've made it through difficult moments before — you're stronger than you know.\n\n🌿 I believe in you.",
    ],
    "anxiety": [
        "Anxiety can feel so overwhelming. A slow breath in for 4 counts, hold for 4, and out for 4 can help calm your nervous system right now. What's been triggering these feelings?\n\n😰 You're not alone in this.",
        "I hear you — anxiety is exhausting. You're doing the right thing by talking about it. Can you tell me more about what's going on? Sometimes putting words to the worry takes away some of its power.\n\n🌿 I'm here with you.",
        "That feeling of being overwhelmed is real and valid. Try the grounding technique: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. It can bring you back to the present.\n\n🌿 You've got this.",
        "Anxiety often tells us worst-case stories. Sometimes gently asking 'Is this definitely true?' can create a little space. What's the thought that's been loudest for you?\n\n😰 I'm listening.",
    ],
    "depression": [
        "Depression can make everything feel heavy and distant. You don't have to have it all figured out — just taking this step to talk is meaningful. What's felt hardest lately?\n\n💙 I'm here for you.",
        "Thank you for trusting me with this. Depression isn't a personal failing — it's something many people struggle with. Is there one small thing, even tiny, that you've managed to do today that you can acknowledge yourself for?\n\n🌿 You are doing better than you think.",
        "When depression settles in, it can distort how we see ourselves and our future. Please know that these feelings, as real as they are right now, are not permanent. Have you been able to connect with anyone you trust recently?\n\n💙 You are not alone.",
        "Depression can make even the simplest things feel impossible. Be gentle with yourself. What's one very small act of self-care you could do in the next hour?\n\n🌸 You deserve kindness — especially from yourself.",
    ],
    "stress": [
        "Stress builds up when we're juggling more than feels manageable. Can you identify the one thing that's creating the most pressure right now? Sometimes tackling just one piece makes the whole pile feel lighter.\n\n😤 I hear you.",
        "Burnout and overwhelm are your mind's way of saying 'I need support.' You're not weak for feeling this, you're human. What's one thing you could let go of or ask for help with this week?\n\n🌿 You don't have to do it all alone.",
        "When everything feels like too much, it's important to remember you don't have to handle it all at once. What's one small step you could take today to give yourself even a moment of relief?\n\n🌿 Breathe. One thing at a time.",
        "I understand how draining that level of stress can be. Your body and mind need moments of relief — even 5 minutes of stepping outside or making a warm drink can create a tiny reset. What would give you even a small sense of relief?\n\n🌿 You deserve a break.",
    ],
    "loneliness": [
        "Reaching out — even here — is a meaningful connection. What kind of connection are you missing most right now?\n\n🥺 You are not as alone as loneliness makes you feel.",
        "I'm here with you. Feeling isolated is incredibly difficult, and I'm glad you spoke up. Is there one person in your life — even someone you haven't spoken to in a while — you might feel comfortable reaching out to?\n\n🥺 You matter.",
        "Loneliness is a difficult feeling to navigate. Thank you for sharing this with me. Have you been able to reach out to anyone recently, even just for a brief connection? Sometimes small steps can help.\n\n🌿 Connection starts with one small moment.",
        "You're taking a brave step by talking about it. What's one small way you could connect with someone today, even if it's just a message or a brief conversation?\n\n🥺 You deserve connection.",
    ],
    "joy": [
        "That's really wonderful to hear! I'm so glad you're experiencing some positivity. What's contributing to this good mood? Recognising the sources of happiness helps us nurture more of it.\n\n🌸 Hold onto this feeling!",
        "I love hearing that you're doing well! Celebrating these positive moments is so important for mental health. What's been going well for you lately?\n\n🌸 This makes me really happy to hear.",
        "That's fantastic! It's great that you're experiencing some positive feelings. What do you think helped you get to this place? Sometimes recognising what works helps us maintain it.\n\n🌸 You deserve every bit of this joy.",
    ],
    "disgust": [
        "It sounds like something has really unsettled you. What's been bothering you the most? Sometimes naming it exactly takes away some of its power.\n\n🍃 I'm here to listen.",
        "I understand that feeling of being disturbed or uncomfortable. Your reaction makes complete sense. Would you like to talk through what happened?\n\n🌿 You're safe here.",
        "That sounds really difficult to sit with. What would help you feel a bit better or more at ease right now?\n\n🍃 I'm listening.",
    ],
    "surprise": [
        "It sounds like something unexpected has happened. How are you feeling about it now that the initial shock is settling?\n\n🌙 Give yourself time to process.",
        "Unexpected things can really throw us off balance. You don't have to figure everything out at once — what feels most important to address first?\n\n🌿 One breath at a time.",
        "That's a lot to take in. Take a breath. What feels most present for you right now?\n\n🌙 I'm here with you.",
    ],
    "neutral": [
        "I'm here to listen to whatever's on your mind. There's no pressure — share as much or as little as feels comfortable.\n\n🌿 I'm here for you.",
        "Thank you for reaching out. I'm here with you. What would you most like to talk about today?\n\n☁️ This is a safe space.",
        "I'm listening. What's been going on for you lately? Sometimes just talking it through brings clarity.\n\n🌿 Take your time.",
    ],
    "hopeful": [
        "Hope is powerful — it's the beginning of moving forward. What's giving you that sense of possibility?\n\n🌟 I love hearing this.",
        "I'm glad to sense some hope in what you're sharing. That's a meaningful shift. What do you think has helped you get to this place?\n\n🌟 Keep going.",
    ],
}

EMOTION_EMOJI = {
    "sadness": "💙", "anger": "🌊", "fear": "🌿", "anxiety": "😰",
    "joy": "🌸", "disgust": "🍃", "surprise": "🌙", "neutral": "☁️",
    "depression": "💙", "stress": "😤", "loneliness": "🥺", "hopeful": "🌟",
}

def detect_crisis(message):
    text = message.lower()
    return any(kw in text for kw in CRISIS_KEYWORDS)

def crisis_response(user_name):
    return (
        f"💙 I'm really sorry you're feeling this way, {user_name}. "
        "Please know that you are not alone, and what you're feeling right now does not have to be permanent.\n\n"
        "Please reach out for immediate support:\n"
        "• iCall (India): 9152987821\n"
        "• Vandrevala Foundation (India, 24/7): 1860-2662-345\n"
        "• Crisis Text Line: Text HOME to 741741\n"
        "• IASP Crisis Centres: https://www.iasp.info/resources/Crisis_Centres/\n\n"
        "I'm right here with you. Would you like to talk about what you're going through?"
    )

def generate_response(message, emotion, user_name):
    if detect_crisis(message):
        return crisis_response(user_name)

    emotion = emotion.lower()
    prefix    = EMPATHY_PREFIX.get(emotion, EMPATHY_PREFIX["neutral"])
    responses = RESPONSES.get(emotion, RESPONSES["neutral"])
    body      = random.choice(responses)

    return prefix + body

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No input"}))
        sys.exit(1)
    try:
        data      = json.loads(sys.argv[1])
        message   = data.get("message", "")
        emotion   = data.get("emotion", "neutral")
        user_name = data.get("userName", "friend")
        response  = generate_response(message, emotion, user_name)
        print(json.dumps({"response": response}))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
