// src/Mosaic.js
import React, { useEffect, useRef } from "react";

export default function Mosaic({ tiles, canvasWidth = 860, canvasHeight = 420 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const padding = 30; // tighter padding
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    tiles.forEach((tile) => {
      const x = Math.random() * (canvasWidth - padding * 2) + padding;
      const y = Math.random() * (canvasHeight - padding * 2) + padding;
      const size = (tile.score || 0.5) * 35 + 10; // smaller, elegant

      ctx.save();
      ctx.translate(x, y);

      // Neon glow
      ctx.shadowColor = tile.color;
      ctx.shadowBlur = size * 0.9; // bloom effect
      ctx.fillStyle = tile.color;

      switch (tile.emotion) {
        case "joy":
        case "love":
        case "surprise":
          ctx.beginPath();
          ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "anger":
        case "frustration":
          ctx.fillRect(-size / 2, -size / 2, size, size);
          break;
        default:
          ctx.beginPath();
          ctx.moveTo(0, -size / 2);
          ctx.lineTo(size / 2, size / 2);
          ctx.lineTo(-size / 2, size / 2);
          ctx.closePath();
          ctx.fill();
      }

      ctx.restore();
    });
  }, [tiles, canvasWidth, canvasHeight]);

  return (
    <canvas
  ref={canvasRef}
  width={canvasWidth}
  height={canvasHeight}
  className="animated-canvas"
  style={{
    width: "100%",
    height: "100%",
    display: "block",
    background: "#000",
    borderRadius: 12
  }}
/>
  );
}
