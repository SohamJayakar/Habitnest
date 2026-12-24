import { useState } from 'react';
import { At, Card, Icon, Ring, Streak } from '../components/ui.jsx';
import { START, TODAY, day, short, weekday } from '../lib/dates.js';
import { COLORS, range, streakOf } from '../lib/habits.js';

const RANGES = [[28, '4 weeks'], [84, '12 weeks'], [364, 'Year']];
const WEEKDAY_NAMES = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
const mix = (color, pct) => `color-mix(in srgb,${color} ${pct}%,#1e1e20)`;

export default function Insights({ habits, accent }) {
  const [days, setDays] = useState(84);
  const [onlyId, setOnlyId] = useState(null);
  const only = habits.find((h) => h.id === onlyId);
  const list = only ? [only] : habits;
  const color = COLORS[only ? only.color : accent];
  const from = day(TODAY, 1 - days);
  const earlierFrom = day(from, -days);
  const hasEarlier = earlierFrom >= START;
  const current = range(list, from, TODAY);
  const delta = current.pct - range(list, earlierFrom, day(from, -1)).pct;
  const label = { 28: '4 weeks', 84: '12 weeks', 364: 'year' }[days];
  const toggle = (id) => setOnlyId((v) => (v === id ? null : id));

  const count = days === 28 ? 28 : days === 84 ? 12 : 52;
  const step = days / count;
  const width = (563 - (count - 1) * 3) / count;
  const bars = Array.from({ length: count }, (_, i) => range(list, day(from, i * step), day(from, (i + 1) * step - 1)).pct);

  const byWeekday = [0, 1, 2, 3, 4, 5, 6].map((w) => {
    let done = 0;
    let total = 0;
    for (let d = from; d <= TODAY; d = day(d, 1)) {
      if (weekday(d) !== w) continue;
      const r = range(list, d, d);
      done += r.done;
      total += r.total;
    }
    return total ? Math.round((done / total) * 100) : 0;
  });
  const high = Math.max(...byWeekday);
  const tracked = byWeekday.filter(Boolean);
  const low = tracked.length ? Math.min(...tracked) : 0;

  const perHabit = habits.map((habit) => {
    const now = range([habit], from, TODAY);
    const before = range([habit], earlierFrom, day(from, -1));
    return { habit, pct: now.pct, delta: hasEarlier && before.total ? now.pct - before.pct : null };
  }).sort((a, b) => b.pct - a.pct);

  const times = ['Morning', 'Afternoon', 'Evening', 'Any time'].map((t) => ({ t, ...range(habits.filter((h) => h.time === t), from, TODAY) }));
  const bestTime = [...times].sort((a, b) => b.pct - a.pct)[0];
  const riser = perHabit.filter((p) => p.delta > 0).sort((a, b) => b.delta - a.delta)[0];
  const notes = [
    ['calendar', `${WEEKDAY_NAMES[byWeekday.indexOf(high)]} are the strongest day at ${high}%. ${WEEKDAY_NAMES[byWeekday.indexOf(low)] ?? 'None'} are the weakest at ${low}%.`],
    ...(riser && !only ? [['trending-up', `${riser.habit.name} is up ${riser.delta} points on the ${label} before.`]] : []),
    ['sunrise', `${bestTime.t} habits are the most reliable: ${bestTime.pct}% done.`],
  ];

  return (
    <>
      <At x={25} y={66} className="label">{short(from)} to {short(TODAY)} · {only ? only.name : 'All habits'}</At>
      <At x={25} y={83} className="num" style={{ fontSize: 34 }}>Insights</At>
      <div className="seg" style={{ left: 1046, top: 80, width: 209, height: 41, borderRadius: 21 }}>
        {RANGES.map(([v, t]) => <button key={v} className={days === v ? 'on' : ''} style={{ borderRadius: 17 }} onClick={() => setDays(v)}>{t}</button>)}
      </div>
      {only && (
        <button className="soft abs" style={{ right: 246, top: 81, background: color, color: 'var(--ink)' }} onClick={() => toggle(only.id)}>
          <Icon name={only.icon} />{only.name}<Icon name="x" />
        </button>
      )}

      <Card x={25} y={135} w={297} h={270}>
        <At x={21} y={22} className="label">Done out of due</At>
        <At x={21} y={73}><Ring size={118} r={53} width={11} pct={current.pct} color={color} /></At>
        <At x={21} y={111} className="num" style={{ width: 118, textAlign: 'center', fontSize: 35 }}>
          {current.pct}<span style={{ fontSize: 14, color: 'var(--muted)' }}>%</span>
        </At>
        {hasEarlier ? (
          <>
            <At x={157} y={106} className="num" style={{ fontSize: 14, color: delta >= 0 ? COLORS.mint : COLORS.coral }}>{delta >= 0 ? '↗' : '↘'} {Math.abs(delta)} pts</At>
            <At x={157} y={129} style={{ color: 'var(--muted)', fontSize: 11, lineHeight: 1.4 }}>against the {label}<br />before</At>
          </>
        ) : (
          <At x={157} y={108} style={{ fontSize: 12, fontWeight: 600 }}>
            No earlier period<br /><small style={{ color: 'var(--muted)' }}>Nothing was tracked<br />before this range</small>
          </At>
        )}
        <At x={21} y={230} style={{ fontSize: 12 }}><b>{current.done}</b> done out of <b>{current.total}</b> due</At>
      </Card>

      <Card x={336} y={135} w={608} h={270}>
        <At x={21} y={22} className="label">{days === 28 ? 'Day by day' : 'Week by week'}</At>
        <div className="label abs" style={{ right: 21, top: 22 }}>Share done</div>
        {bars.map((p, i) => (
          <div key={i} className="abs" title={`${p}%`} style={{ left: 22 + i * (width + 3), bottom: 44, width, height: Math.max(p * 1.5, 3), borderRadius: 4, background: i === count - 1 ? color : mix(color, 62) }} />
        ))}
        <At x={21} y={233} className="label">{short(from)}</At>
        <At x={286} y={233} className="label">{short(day(from, days / 2))}</At>
        <div className="label abs" style={{ right: 21, top: 233 }}>{short(TODAY)}</div>
      </Card>

      <Card x={958} y={135} w={297} h={270}>
        <At x={21} y={22} className="label">By weekday</At>
        {byWeekday.map((p, i) => (
          <div key={i}>
            <At x={21 + i * 37} y={49} className="label" style={{ width: 30, textAlign: 'center' }}>{p || '–'}</At>
            <div className="vbar" style={{ left: 21 + i * 37, top: 68, width: 30, height: 160, borderRadius: 9, '--c': p === high ? color : mix(color, 52) }}>
              <i style={{ height: `${p}%`, borderRadius: 9 }} />
            </div>
            <At x={21 + i * 37} y={235} className="label" style={{ width: 30, textAlign: 'center' }}>{'MTWTFSS'[i]}</At>
          </div>
        ))}
      </Card>

      <Card x={25} y={420} w={712} h={323}>
        <At x={21} y={17} className="label">Habit by habit</At>
        <div className="label abs" style={{ right: 21, top: 17 }}>Click one to look at it alone</div>
        <div className="abs" style={{ left: 0, right: 0, top: 36, bottom: 10, overflowY: 'auto', scrollbarWidth: 'none' }}>
          {perHabit.map(({ habit, pct, delta: d }, i) => (
            <button key={habit.id} className="hrow" style={{ top: i * 33.7, width: 680, '--c': COLORS[habit.color] }} onClick={() => toggle(habit.id)}>
              <span className="ico"><Icon name={habit.icon} /></span>
              <b>{habit.name}</b>
              <span className="bar"><i style={{ width: `${pct}%` }} /></span>
              <span className="rate">{pct}<small>%</small></span>
              <span className="up" style={d < 0 ? { color: COLORS.coral } : undefined}>{d === null ? '–' : `${d >= 0 ? '↗' : '↘'} ${Math.abs(d)}`}</span>
              <Streak value={streakOf(habit)} style={{ justifySelf: 'end' }} />
            </button>
          ))}
        </div>
      </Card>

      <Card x={751} y={420} w={504} h={323}>
        <At x={21} y={22} className="label">What the numbers say</At>
        <div className="abs" style={{ left: 21, right: 21, top: 76 }}>
          {notes.map(([icon, text]) => <div key={icon} className="say"><i><Icon name={icon} /></i><span>{text}</span></div>)}
        </div>
        <div className="abs" style={{ left: 21, right: 21, top: 250, borderTop: '1px solid var(--line)', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', paddingTop: 14 }}>
          {times.map(({ t, pct }) => (
            <div key={t}>
              <span className="num" style={{ fontSize: 17 }}>{pct}<small style={{ fontSize: 9 }}>%</small></span>
              <div className="label">{t}</div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
