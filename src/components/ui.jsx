import { useEffect, useRef, useState } from 'react';
import { ICONS } from '../lib/icons.js';

export function CountUp({ value, className }) {
  const [shown, setShown] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? value : 0);
  const shownRef = useRef(shown);

  useEffect(() => {
    const from = shownRef.current;
    const to = value;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || from === to) {
      shownRef.current = to;
      setShown(to);
      return undefined;
    }

    const duration = 700;
    let frame;
    let started;
    const onPreferenceChange = (event) => {
      if (!event.matches) return;
      window.cancelAnimationFrame(frame);
      shownRef.current = to;
      setShown(to);
    };
    preference.addEventListener('change', onPreferenceChange);
    const animate = (now) => {
      if (started === undefined) started = now;
      const progress = Math.min((now - started) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const next = from + (to - from) * eased;
      shownRef.current = next;
      setShown(next);
      if (progress < 1) frame = window.requestAnimationFrame(animate);
      else shownRef.current = to;
    };

    frame = window.requestAnimationFrame(animate);
    return () => {
      window.cancelAnimationFrame(frame);
      preference.removeEventListener('change', onPreferenceChange);
    };
  }, [value]);

  return <span className={className ? `count-up ${className}` : 'count-up'}>{Math.round(shown).toLocaleString('en-US')}</span>;
}

export function Icon({ name, style }) {
  return <svg className="i" style={style} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;
}

export function Streak({ value, ...rest }) {
  return (
    <div className="streak" {...rest}>
      <Icon name="flame" />
      {typeof value === 'number' ? <CountUp value={value} /> : value}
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
