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
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" strokeWidth={width}>
      <circle cx={m} cy={m} r={r} stroke="#333336" />
      <circle cx={m} cy={m} r={r} stroke={color} strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} transform={`rotate(-90 ${m} ${m})`} />
    </svg>
  );
}

export const bigFlame = { color: '#ff7a45', fill: '#ff9b45' };
