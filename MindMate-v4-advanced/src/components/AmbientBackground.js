import React, { useEffect, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';

// ─── Falling leaves (day / light mode) ───────────────────────────────────────
const LEAF_SHAPES = ['🍂', '🍁', '🌿', '🍃', '🌱'];

function FallingLeaves({ isDark }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const leaves = [];

    const createLeaf = () => {
      const leaf = document.createElement('div');
      const shape = LEAF_SHAPES[Math.floor(Math.random() * LEAF_SHAPES.length)];
      const size  = 14 + Math.random() * 18;
      const left  = Math.random() * 100;
      const dur   = 8 + Math.random() * 12;
      const delay = Math.random() * 10;
      const drift = (Math.random() - 0.5) * 120;

      leaf.textContent = shape;
      leaf.style.cssText = `
        position:absolute;
        top:-60px;
        left:${left}%;
        font-size:${size}px;
        opacity:${0.4 + Math.random() * 0.4};
        animation: leafFall ${dur}s ${delay}s linear infinite;
        --drift: ${drift}px;
        pointer-events:none;
        will-change:transform;
        filter: ${isDark ? 'brightness(0.6)' : 'brightness(1)'};
      `;
      container.appendChild(leaf);
      leaves.push(leaf);
    };

    for (let i = 0; i < 18; i++) createLeaf();

    return () => { leaves.forEach(l => l.remove()); };
  }, [isDark]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
    />
  );
}

// ─── Fireflies (night mode) ───────────────────────────────────────────────────
function Fireflies() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const flies = [];

    for (let i = 0; i < 28; i++) {
      const fly = document.createElement('div');
      const x   = Math.random() * 100;
      const y   = Math.random() * 100;
      const dur  = 3 + Math.random() * 5;
      const size = 3 + Math.random() * 4;
      const hue  = 60 + Math.random() * 80; // yellow-green

      fly.style.cssText = `
        position:absolute;
        left:${x}%;
        top:${y}%;
        width:${size}px;
        height:${size}px;
        border-radius:50%;
        background:hsl(${hue},100%,75%);
        box-shadow:0 0 ${size * 2}px ${size}px hsl(${hue},100%,65%);
        animation:
          fireflyFloat ${dur}s ${Math.random() * dur}s ease-in-out infinite alternate,
          fireflyBlink ${1.5 + Math.random() * 2}s ${Math.random() * 2}s ease-in-out infinite;
        pointer-events:none;
        will-change:transform,opacity;
      `;
      container.appendChild(fly);
      flies.push(fly);
    }

    return () => { flies.forEach(f => f.remove()); };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
    />
  );
}

// ─── Main ambient component ───────────────────────────────────────────────────
const AmbientBackground = () => {
  const { isDark, isNight } = useTheme();
  const showFireflies = isNight || isDark;

  return (
    <>
      <style>{`
        @keyframes leafFall {
          0%   { transform: translateY(-60px) translateX(0) rotate(0deg); opacity:0; }
          10%  { opacity:0.7; }
          90%  { opacity:0.5; }
          100% { transform: translateY(110vh) translateX(var(--drift)) rotate(720deg); opacity:0; }
        }
        @keyframes fireflyFloat {
          0%   { transform: translate(0,0); }
          100% { transform: translate(${Math.random()>0.5?'':'-'}${20+Math.random()*40}px, ${Math.random()>0.5?'':'-'}${20+Math.random()*40}px); }
        }
        @keyframes fireflyBlink {
          0%,100% { opacity:0.15; }
          50%     { opacity:1; }
        }
      `}</style>
      {showFireflies ? <Fireflies /> : <FallingLeaves isDark={isDark} />}
    </>
  );
};

export default AmbientBackground;
