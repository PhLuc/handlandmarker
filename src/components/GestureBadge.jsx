import React from 'react';

const GESTURE_MAP = {
  'ONE': { text: '1', emoji: '1️⃣', color: '#3b82f6' },
  'TWO': { text: '2', emoji: '2️⃣', color: '#8b5cf6' },
  'THREE': { text: '3', emoji: '3️⃣', color: '#ec4899' },
  'FOUR': { text: '4', emoji: '4️⃣', color: '#f43f5e' },
  'FIVE': { text: '5', emoji: '5️⃣', color: '#f59e0b' },
  'THUMBS_UP': { text: 'Like', emoji: '👍', color: '#10b981' },
  'FIST': { text: 'Stop', emoji: '✊', color: '#ef4444' },
  'PEACE': { text: 'Victory', emoji: '✌️', color: '#0ea5e9' },
  'OK_SIGN': { text: 'OK', emoji: '👌', color: '#14b8a6' },
};

export default function GestureBadge({ gesture }) {
  if (!gesture) {
    return (
      <div className="panel-card gesture-result">
        <h2 style={{ width: '100%', textAlign: 'left', marginBottom: 'auto' }}>Gesture Result</h2>
        <div style={{ color: 'var(--text-muted)', margin: 'auto' }}>Waiting for gesture...</div>
      </div>
    );
  }

  const info = GESTURE_MAP[gesture] || { text: gesture, emoji: '🤔', color: '#64748b' };

  return (
    <div className="panel-card gesture-result">
      <h2 style={{ width: '100%', textAlign: 'left', marginBottom: '0' }}>Gesture Result</h2>
      <div className="gesture-badge" key={gesture} style={{ color: info.color }}>
        <div style={{ fontSize: '6rem' }}>{info.emoji}</div>
        <span className="label">{info.text}</span>
      </div>
    </div>
  );
}
