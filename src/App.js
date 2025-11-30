// src/App.js
import React, { useState } from "react";
import Mosaic from "./Mosaic";
import analyzeEmotion from "./emotionModel";
import { emotionColors } from "./emotionColors";
import "./GlowTheme.css";

export default function App() {
  const [text, setText] = useState("");
  const [tiles, setTiles] = useState([]);
  const [interpretation, setInterpretation] = useState("");
  const [message, setMessage] = useState("");

  function makeId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  const EXAMPLES = [
    "I woke up feeling joy and excited, then anxious about my presentation. A surprise message made me feel love, but the evening left me stressed and sad.",
    "Walking home, I felt content and calm, then suddenly angry when it rained. Later, I felt happy seeing a friend, and relaxed before bed.",
    "I felt bored in class, then surprised by an unexpected test. Joyful when I finished early, but anxious about the next assignment.",
    "During a meeting I was stressed and frustrated, later felt love when a friend called, then excited when my idea was praised.",
    "I was happy and calm in the morning, anxious around noon, excited for the evening, then sad when plans were canceled.",
    "Feeling neutral at first, I suddenly felt fear walking in the dark, then love when seeing a pet, and joy after a fun call.",
    "I was excited and happy at the concert, surprised by a special guest, calm during a quiet song, then stressed after a delay.",
    "Morning started bored and anxious, then joy from breakfast, love when talking with family, calm during a walk, and content at sunset.",
    "I felt frustrated and angry when work piled up, excited for a break, calm on a short walk, surprised by a gift, and happy by evening.",
    "Feeling relaxed at first, then anxious about an upcoming test, happy when finished, surprised by a call, love from friends, and content to sleep."
  ];

  // --- Add tiles ---
  async function handleAddToMosaic() {
    setMessage("");
    if (!text || text.trim().length === 0) {
      setMessage("Please write a short story or sentence first.");
      return;
    }

    const result = await analyzeEmotion(text);
    if (!result || result.length === 0) {
      setMessage("No emotions detected. Try rephrasing.");
      return;
    }

    const newTiles = result.map((r) => {
      const id = makeId();
      const score = r.score ?? 0.5;
      return {
        id,
        emotion: r.label,
        score,
        color: emotionColors[r.label] || "#bdbdbd"
      };
    });

    setTiles((prev) => [...prev, ...newTiles]);
    setText("");
    setInterpretation("");
  }

  // --- Interpret Mosaic ---
  function handleInterpret() {
    setMessage("");
    if (!tiles || tiles.length === 0) {
      setMessage("No tiles present. Add a story or load an example first.");
      setInterpretation("");
      return;
    }

    const counts = {};
    const sums = {};
    tiles.forEach((t) => {
      counts[t.emotion] = (counts[t.emotion] || 0) + 1;
      sums[t.emotion] = (sums[t.emotion] || 0) + (t.score ?? 0);
    });

    let dominant = null;
    let maxCount = 0;
    Object.entries(counts).forEach(([emotion, count]) => {
      if (count > maxCount) {
        dominant = emotion;
        maxCount = count;
      } else if (count === maxCount && dominant) {
        const aAvg = sums[dominant] / counts[dominant];
        const bAvg = sums[emotion] / counts[emotion];
        if (bAvg > aAvg) dominant = emotion;
      }
    });

    const domTiles = tiles.filter((t) => t.emotion === dominant);
    const avgIntensity = domTiles.length
      ? Math.round((domTiles.reduce((s, t) => s + (t.score || 0), 0) / domTiles.length) * 100)
      : 0;

    const palette = Object.entries(counts)
      .map(([e, c]) => `${e} (${c})`)
      .join(", ");

    const seen = [];
    tiles.forEach((t) => {
      if (!seen.includes(t.emotion)) seen.push(t.emotion);
    });
    const narrative = seen.join(" → ");

    const interp = `Mosaic interpreted — export when ready.\n\nPsychologically, the piece is dominated by ${dominant} (${domTiles.length} tiles) with an average intensity of ${avgIntensity}%.\n\nArtistically, the work arranges clusters of ${palette} around the canvas. Neon glow and subtle grout guide the eye.\n\nNarrative arc: ${narrative}.`;

    setInterpretation(interp);
  }

  // --- Load example ---
  function handleLoadExample() {
    const idx = Math.floor(Math.random() * EXAMPLES.length);
    setText(EXAMPLES[idx]);
  }

  // --- Clear Mosaic ---
  function handleClear() {
    setTiles([]);
    setInterpretation("");
    setMessage("Mosaic cleared.");
  }

  // --- Export Mosaic ---
  function handleExport() {
  const canvas = document.querySelector("canvas.animated-canvas");
  if (!canvas) {
    console.error("Canvas not found!");
    return;
  }

  const png = canvas.toDataURL("image/png"); // get PNG data

  const link = document.createElement("a");
  link.download = "neuro-mosaic.png";
  link.href = png;
  link.click();
}

  const legendEntries = Object.entries(emotionColors);

  return (
    <div style={{ background: "#000", minHeight: "100vh", padding: 28, color: "cyan", fontFamily: "Inter, sans-serif" }}>
      <h1 className="rainbow-glow" style={{ textAlign: "center", marginBottom: 12, fontSize: 36, fontWeight: 700 }}>
        NeuroMosaic
      </h1>

      <div style={{ maxWidth: 880, margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          placeholder="Write your story or feelings..."
          style={{ width: "100%", padding: 12, borderRadius: 10, background: "#0b0b0b", color: "white", border: "1px solid rgba(255,255,255,0.06)" }}
        />

        <div style={{ display: "flex", gap: 10 }}>
          <button className="neon-btn" onClick={handleAddToMosaic}>Add to Mosaic</button>
          <button className="neon-btn" onClick={handleInterpret}>Interpret Mosaic</button>
          <button className="neon-btn" onClick={handleLoadExample}>Load Example</button>
          <button className="neon-btn" onClick={handleClear}>Clear Mosaic</button>
          <button className="neon-btn" onClick={handleExport}>Export Mosaic</button>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
          {legendEntries.map(([name, color]) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 8, background: "rgba(255,255,255,0.02)", boxShadow: `0 0 14px ${color}30` }}>
              <div style={{ width: 16, height: 16, background: color, borderRadius: 6, boxShadow: `0 0 8px ${color}88` }} />
              <div style={{ color: "white", fontSize: 13 }}>{name}</div>
            </div>
          ))}
        </div>

        <div style={{ width: "100%", marginTop: 10 }}>
          <Mosaic tiles={tiles} canvasWidth={860} canvasHeight={420} />
        </div>

        <div style={{ width: "100%", marginTop: 12, maxWidth: 860 }}>
          {message && <div style={{ color: "#FFD966", marginBottom: 8 }}>{message}</div>}
          <div style={{ whiteSpace: "pre-wrap", background: "#070707", padding: 12, borderRadius: 8, border: "1px solid rgba(255,255,255,0.03)", minHeight: 64 }}>
            {interpretation || "Add or interpret a story to see the analysis here."}
          </div>
        </div>
      </div>
    </div>
  );
}
