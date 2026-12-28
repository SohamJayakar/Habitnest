import { useEffect, useState } from 'react';
import { ICONS } from '../lib/icons.js';

export function Icon({ name, style }) {
  return <svg className="i" style={style} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;
}

export function Streak({ value, ...rest }) {
  return (
    <div className="streak" {...rest}>
      <Icon name="flame" />
      {value}
    </div>
  );
}

export function Ring({ size, r, width, pct, color }) {
  const c = 2 * Math.PI * r;
  const m = size / 2;
  const progress = Math.max(0, Math.min(100, pct));
  const targetOffset = c * (1 - progress / 100);
  const [offset, setOffset] = useState(c);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setOffset(targetOffset));
    return () => window.cancelAnimationFrame(frame);
  }, [targetOffset]);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" strokeWidth={width}>
      <circle cx={m} cy={m} r={r} stroke="#333336" />
      <circle className="progress-ring-value" cx={m} cy={m} r={r} stroke={color} strokeLinecap="round"
        strokeDasharray={`${c} ${c}`} strokeDashoffset={offset} transform={`rotate(-90 ${m} ${m})`} />
    </svg>
  );
}

export const bigFlame = { color: '#ff7a45', fill: '#ff9b45' };
