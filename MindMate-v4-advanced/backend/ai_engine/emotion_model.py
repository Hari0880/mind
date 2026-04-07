#!/usr/bin/env python3
"""
MindMate — Emotion Detection Engine
Uses HuggingFace transformers (j-hartmann/emotion-english-distilroberta-base)
to classify user messages into one of 7 emotion categories.

Usage:
    python3 emotion_model.py '{"message": "I feel very anxious today"}'

Output (JSON):
    {"emotion": "fear", "confidence": 0.92, "all_scores": {...}}
"""

import sys
import json
import os

# Suppress tokenizer parallelism warnings
os.environ["TOKENIZERS_PARALLELISM"] = "false"


def detect_emotion(message: str) -> dict:
    """Run emotion classification on a text message."""
    try:
        from transformers import pipeline

        # Load emotion classifier (downloads ~300MB on first run, cached afterwards)
        # Model: j-hartmann/emotion-english-distilroberta-base
        # Labels: anger, disgust, fear, joy, neutral, sadness, surprise
        classifier = pipeline(
            task="text-classification",
            model="j-hartmann/emotion-english-distilroberta-base",
            top_k=None,          # return all scores
            device=-1            # CPU only (no CUDA required)
        )

        results = classifier(message[:512])  # truncate to model max length
        if isinstance(results, list) and len(results) > 0:
            # results is a list of lists when top_k=None
            scores = results[0] if isinstance(results[0], list) else results

            # Map model labels → MindMate emotion labels
            label_map = {
                "anger":    "anger",
                "disgust":  "anger",      # map disgust → anger
                "fear":     "anxiety",
                "joy":      "joy",
                "neutral":  "neutral",
                "sadness":  "sadness",
                "surprise": "neutral",
            }

            best = max(scores, key=lambda x: x["score"])
            all_scores = {label_map.get(s["label"].lower(), "neutral"): round(s["score"], 4) for s in scores}
            emotion = label_map.get(best["label"].lower(), "neutral")
            confidence = round(best["score"], 4)
        else:
            emotion, confidence, all_scores = "neutral", 0.5, {}

    except ImportError:
        # Fallback rule-based detection if transformers not installed
        emotion, confidence, all_scores = rule_based_detection(message)

    return {"emotion": emotion, "confidence": confidence, "all_scores": all_scores}


def rule_based_detection(message: str) -> tuple:
    """
    Lightweight keyword-based fallback when transformers is not installed.
    Returns (emotion, confidence, all_scores).
    """
    text = message.lower()

    rules = [
        ("anxiety",    ["anxious", "anxiety", "panic", "worried", "nervous", "overwhelmed", "scared", "fear", "afraid"]),
        ("depression", ["depressed", "depression", "hopeless", "empty", "worthless", "numb", "meaningless"]),
        ("stress",     ["stressed", "stress", "burnout", "pressure", "exhausted", "too much", "overwhelmed"]),
        ("anger",      ["angry", "anger", "furious", "mad", "irritated", "frustrated", "rage", "annoyed"]),
        ("loneliness", ["lonely", "alone", "isolated", "no one", "disconnected", "loneliness"]),
        ("sadness",    ["sad", "crying", "cry", "tears", "grief", "heartbroken", "down", "miserable"]),
        ("joy",        ["happy", "joy", "great", "wonderful", "excited", "fantastic", "grateful", "blessed", "amazing"]),
    ]

    for emotion, keywords in rules:
        if any(kw in text for kw in keywords):
            return emotion, 0.75, {emotion: 0.75}

    return "neutral", 0.6, {"neutral": 0.6}


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No input provided"}))
        sys.exit(1)

    try:
        data = json.loads(sys.argv[1])
        message = data.get("message", "")
        result = detect_emotion(message)
        print(json.dumps(result))
    except json.JSONDecodeError as e:
        print(json.dumps({"error": f"Invalid JSON input: {e}"}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
