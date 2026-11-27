"""Lexicon-based sentiment analysis service with negation and intensifier handling."""

from __future__ import annotations

import re
from typing import Any

POSITIVE_WORDS = {
    "good", "great", "excellent", "amazing", "awesome", "wonderful", "fantastic",
    "smooth", "smoothly", "fast", "easy", "helpful", "clean", "love", "loved",
    "like", "liked", "happy", "pleased", "perfect", "reliable", "stable",
    "brilliant", "impressive", "accurate", "clear", "nice", "best", "enjoy",
    "enjoyed", "success", "successful", "intuitive", "responsive", "solid",
}

NEGATIVE_WORDS = {
    "bad", "terrible", "awful", "horrible", "poor", "slow", "broken", "crash",
    "crashed", "error", "errors", "fail", "failed", "failure", "bug", "bugs",
    "buggy", "hard", "difficult", "confusing", "hate", "hated", "ugly",
    "unstable", "timeout", "unusable", "worst", "sad", "angry", "disappointed",
    "laggy", "freeze", "frozen", "wrong", "missing", "rejected", "problem",
}

NEGATIONS = {"not", "no", "never", "hardly", "barely", "dont", "don't", "isnt", "isn't", "wasnt", "wasn't", "cannot", "cant", "can't"}
INTENSIFIERS = {"very", "extremely", "really", "super", "highly", "totally", "absolutely", "quite"}

_TOKEN_RE = re.compile(r"[a-zA-Z']+")


def analyze_sentiment(text: str) -> dict[str, Any]:
    """Analyze sentiment of input text and return label, confidence score, and breakdown."""
    tokens = [t.lower() for t in _TOKEN_RE.findall(text)]

    pos_score = 0.0
    neg_score = 0.0
    matched_positive: list[str] = []
    matched_negative: list[str] = []

    for idx, token in enumerate(tokens):
        weight = 1.0
        prev_tokens = tokens[max(0, idx - 2) : idx]
        if any(p in INTENSIFIERS for p in prev_tokens):
            weight *= 1.4
        negated = any(p in NEGATIONS for p in prev_tokens)

        if token in POSITIVE_WORDS:
            if negated:
                neg_score += weight
                matched_negative.append(f"not {token}")
            else:
                pos_score += weight
                matched_positive.append(token)
        elif token in NEGATIVE_WORDS:
            if negated:
                pos_score += weight * 0.8
                matched_positive.append(f"not {token}")
            else:
                neg_score += weight
                matched_negative.append(token)

    net = pos_score - neg_score
    total_signal = pos_score + neg_score

    if total_signal == 0 or abs(net) < 0.25:
        label = "neutral"
        score = 0.72 if total_signal == 0 else round(min(0.84, 0.65 + 0.05 * total_signal), 2)
    elif net > 0:
        label = "positive"
        ratio = net / max(total_signal, 1.0)
        score = round(min(0.99, 0.68 + 0.28 * ratio + 0.03 * min(total_signal, 3)), 2)
    else:
        label = "negative"
        ratio = abs(net) / max(total_signal, 1.0)
        score = round(min(0.99, 0.68 + 0.28 * ratio + 0.03 * min(total_signal, 3)), 2)

    return {
        "text": text,
        "label": label,
        "score": score,
        "details": {
            "positive_hits": matched_positive,
            "negative_hits": matched_negative,
            "token_count": len(tokens),
        },
    }
