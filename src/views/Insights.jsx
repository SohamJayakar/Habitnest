import { useState } from 'react';
import { CountUp, Icon, Ring, Streak } from '../components/ui.jsx';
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
  const previous = range(list, earlierFrom, day(from, -1));
  const delta = current.pct - previous.pct;
  const label = { 28: '4 weeks', 84: '12 weeks', 364: 'year' }[days];
  const toggle = (id) => setOnlyId((v) => (v === id ? null : id));

  const count = days === 28 ? 28 : days === 84 ? 12 : 52;
  const step = days / count;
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
    <section className="view insights-view">
      <div className="view-heading">
        <div>
          <div className="label">{short(from)} to {short(TODAY)} · {only ? only.name : 'All habits'}</div>
          <h1>Insights</h1>
        </div>
        {only && (
          <button className="soft selected-habit" style={{ background: color, color: 'var(--ink)' }} onClick={() => toggle(only.id)}>
            <Icon name={only.icon} />{only.name}<Icon name="x" />
          </button>
        )}
        <div className="seg range-picker">
          {RANGES.map(([v, t]) => <button key={v} className={days === v ? 'on' : ''} onClick={() => setDays(v)}>{t}</button>)}
        </div>
      </div>

      <div className="insights-top">
        <section className="card completion-card">
          <div className="label">Done out of due</div>
          <div className="completion-content">
            <div className="completion-ring">
              <Ring size={118} r={53} width={11} pct={current.pct} color={color} />
              <div className="completion-pct num"><CountUp value={current.pct} /><small>%</small></div>
            </div>
            <div className="completion-delta">
              {hasEarlier ? (
                <>
                  <div className="num" style={{ color: delta >= 0 ? COLORS.mint : COLORS.coral }}>{delta >= 0 ? '↗' : '↘'} <CountUp value={Math.abs(delta)} /> pts</div>
                  <p>against the {label}<br />before</p>
                </>
              ) : (
                <div>No earlier period<br /><small>Nothing was tracked before this range</small></div>
              )}
            </div>
          </div>
          <p className="completion-total"><b><CountUp value={current.done} /></b> done out of <b><CountUp value={current.total} /></b> due</p>
        </section>

        <section className="card trend-card">
          <div className="section-heading"><div className="label">{days === 28 ? 'Day by day' : 'Week by week'}</div><div className="label">Share done</div></div>
          <div className="trend-chart" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {bars.map((p, i) => <div key={i} title={`${p}%`} style={{ height: `${Math.max(p, 2)}%`, '--bar-color': i === count - 1 ? color : mix(color, 62) }} />)}
          </div>
          <div className="trend-labels label"><span>{short(from)}</span><span>{short(day(from, days / 2))}</span><span>{short(TODAY)}</span></div>
        </section>

        <section className="card weekday-card">
          <div className="label">By weekday</div>
          <div className="weekday-chart">
            {byWeekday.map((p, i) => (
              <div className="weekday-column" key={i}>
                <span className="label">{p ? <CountUp value={p} /> : '–'}</span>
                <div className="vbar" style={{ '--c': p === high ? color : mix(color, 52) }}><i style={{ height: `${p}%` }} /></div>
                <span className="label">{'MTWTFSS'[i]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="insights-bottom">
        <section className="card habit-insights">
          <div className="section-heading"><div className="label">Habit by habit</div><div className="label">Select one to focus</div></div>
          <div className="habit-insight-list">
            {perHabit.map(({ habit, pct, delta: d }) => (
              <button key={habit.id} className="hrow" style={{ '--c': COLORS[habit.color] }} onClick={() => toggle(habit.id)}>
                <span className="ico"><Icon name={habit.icon} /></span>
                <b>{habit.name}</b>
                <span className="bar"><i style={{ width: `${pct}%` }} /></span>
                <span className="rate"><CountUp value={pct} /><small>%</small></span>
                <span className="up" style={d < 0 ? { color: COLORS.coral } : undefined}>{d === null ? '–' : <>{d >= 0 ? '↗' : '↘'} <CountUp value={Math.abs(d)} /></>}</span>
                <Streak value={streakOf(habit)} />
              </button>
            ))}
          </div>
        </section>

        <section className="card numbers-card">
          <div className="label">What the numbers say</div>
          <div className="insight-notes">
            {notes.map(([icon, text]) => <div key={icon} className="say"><i><Icon name={icon} /></i><span>{text}</span></div>)}
          </div>
          <div className="time-stats">
            {times.map(({ t, pct }) => (
              <div key={t}>
                <span className="num"><CountUp value={pct} /><small>%</small></span>
                <div className="label">{t}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
