// emotionModel.js
// Returns an array of { label, score } with score in 0..1
const KEYWORDS = [
  { words: ["extremely happy", "very happy", "so happy", "ecstatic"], label: "joy", base: 0.9 },
  { words: ["happy", "joyful", "joy"], label: "joy", base: 0.7 },
  { words: ["happiness", "happy"], label: "happiness", base: 0.7 },
  { words: ["excited", "thrilled"], label: "excited", base: 0.8 },

  { words: ["sad", "sorrow", "down"], label: "sad", base: 0.6 },
  { words: ["anger", "angry", "mad", "furious"], label: "anger", base: 0.75 },
  { words: ["anxious", "nervous", "worried"], label: "anxious", base: 0.55 },
  { words: ["fear", "afraid", "scared"], label: "fear", base: 0.65 },

  { words: ["love", "loved", "lovely"], label: "love", base: 0.75 },
  { words: ["surprised", "surprise", "amazed", "awe", "awed"], label: "surprise", base: 0.7 },

  { words: ["calm", "peaceful", "relaxed"], label: "calm", base: 0.6 },
  { words: ["content", "satisfied"], label: "content", base: 0.6 },

  { words: ["neutral"], label: "neutral", base: 0.4 },
  { words: ["bored"], label: "bored", base: 0.35 },
  { words: ["stressed"], label: "stressed", base: 0.75 },
  { words: ["curious", "curiosity", "inquisitive", "interested"], label: "curious", base: 0.6 },
];

function countModifiers(text) {
  return {
    extremely: (text.match(/\bextremely\b/g) || []).length,
    very: (text.match(/\bvery\b/g) || []).length,
    super: (text.match(/\bsuper\b/g) || []).length,
    slightly: (text.match(/\bslightly\b|\ba little\b/g) || []).length,
  };
}

export async function analyzeEmotion(text) {
  if (!text || typeof text !== "string") return [];
  const t = text.toLowerCase();
  const mods = countModifiers(t);

  const found = {};
  for (const entry of KEYWORDS) {
    for (const word of entry.words) {
      if (t.includes(word)) {
        let score = entry.base;
        // modifiers
        score += mods.super * 0.08;
        score += mods.extremely * 0.09;
        score += mods.very * 0.05;
        score -= mods.slightly * 0.06;
        score = Math.min(1, Math.max(0.05, score));
        if (!found[entry.label] || found[entry.label] < score) found[entry.label] = score;
      }
    }
  }

  // fallback heuristics
  if (Object.keys(found).length === 0) {
    if (t.match(/\bhappy\b|\bjoy\b|\bsmile\b/)) found.joy = 0.6;
    if (t.match(/\bsad\b|\btear\b/)) found.sad = 0.5;
    if (t.match(/\bscared\b|\bfear\b/)) found.fear = 0.5;
  }

  // convert to array sorted by score desc
  const out = Object.entries(found)
    .map(([label, score]) => ({ label, score }))
    .sort((a, b) => b.score - a.score);

  return out;
}

export default analyzeEmotion;
