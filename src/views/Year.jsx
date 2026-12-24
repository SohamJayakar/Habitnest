import { useEffect, useState } from 'react';
import { At, Card, Icon, bigFlame } from '../components/ui.jsx';
import { MONTHS, TODAY, YEAR, day, key, short } from '../lib/dates.js';
import { COLORS, checkins, isDone, isDue, longestStreak, perfectCount, perfectRun, range, streakOf } from '../lib/habits.js';

const cellStyle = (ratio, color) =>
  ratio > 0 ? { background: `color-mix(in srgb,${color} ${ratio >= 1 ? 100 : Math.round(20 + ratio * 50)}%,#313134)` } : {};

/** Returns 0 → 1 while the year replays, otherwise 1. */
function useReplay() {
  const [run, setRun] = useState(0);
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    if (!run) return undefined;
    const started = performance.now();
    let frame;
    const step = (now) => {
      const p = Math.max(0, Math.min((now - started) / 2600, 1));
      setProgress(p);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [run]);
  return [progress, () => { setProgress(0); setRun((n) => n + 1); }];
}

function Heatmap({ habits, one, color, onFilter, onOpen }) {
  const [progress, replay] = useReplay();
  const list = one ? [one] : habits;
  const elapsed = Math.round((TODAY - new Date(YEAR, 0, 1, 12)) / 864e5) + 1;
  const shown = Math.floor(progress * elapsed);
  let count = 0;
  let doneDays = 0;
  let index = 0;
  const cells = [];
  const percents = [];

  for (let m = 0; m < 12; m++) {
    let done = 0;
    let total = 0;
    for (let d = 1; d <= new Date(YEAR, m + 1, 0).getDate(); d++) {
      const date = new Date(YEAR, m, d, 12);
      const due = list.filter((h) => isDue(h, date));
      const n = due.filter((h) => isDone(h, date)).length;
      const future = date > TODAY;
      done += n;
      total += due.length;
      count += n;
      if (n) doneDays++;
      const visible = !future && index++ < shown;
      cells.push(
        <button key={key(date)} className={`cell ${future ? 'future' : ''} ${key(date) === key(TODAY) ? 'today' : ''}`}
          title={`${short(date)}: ${n}/${due.length}`} disabled={future} onClick={() => onOpen(date)}
          style={{ left: 60 + (d - 1) * 25.55, top: 155 + m * 25.6, ...(visible && due.length ? cellStyle(n / due.length, color) : {}) }} />,
      );
    }
    percents.push(total ? Math.round((done / total) * 100) : 0);
  }

  return (
    <Card x={25} y={64} w={914} h={542}>
      <At x={21} y={14} className="num" style={{ fontSize: 48 }}>{YEAR}</At>
      <At x={144} y={31} className="label">{one ? one.name : 'All habits'} · day {elapsed}</At>
      <At x={144} y={48}>
        <b className="num" style={{ fontSize: 18 }}>{Math.round((one ? doneDays : count) * progress).toLocaleString('en-US')}</b> {one ? 'days done' : 'check-ins'} this year
      </At>
      <button className="abs" onClick={replay} style={{ right: 22, top: 33, height: 40, borderRadius: 20, background: '#fff', color: 'var(--ink)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, padding: '0 18px' }}>
        <Icon name="play" />Replay the year
      </button>
      <div className="filters">
        <button className={one ? '' : 'on'} onClick={() => onFilter('all')}>All habits</button>
        {habits.map((h) => (
          <button key={h.id} className={one?.id === h.id ? 'on' : ''} style={{ '--c': COLORS[h.color], '--f': COLORS[h.color] }} onClick={() => onFilter(h.id)}>
            <Icon name={h.icon} />{h.name}
          </button>
        ))}
      </div>
      {Array.from({ length: 16 }, (_, i) => <At key={i} x={67 + i * 2 * 25.55} y={138} className="label" style={{ width: 8 }}>{i * 2 + 1}</At>)}
      {MONTHS.map((m, i) => <At key={m} x={21} y={160 + i * 25.6} className="mlabel">{m.slice(0, 3).toUpperCase()}</At>)}
      {cells}
      {percents.map((p, i) => (new Date(YEAR, i, 1) <= TODAY ? <At key={i} x={871} y={160 + i * 25.6} className="num" style={{ fontSize: 10.5 }}>{p}%</At> : null))}
      <At x={21} y={509} className="label">Less</At>
      {[0, 0.4, 1].map((r, i) => <div key={r} className="cell" style={{ width: 13, height: 13, borderRadius: 4, left: 60 + i * 19, top: 509, ...cellStyle(r, color) }} />)}
      <At x={120} y={509} className="label">{one ? 'Done' : 'Perfect'}</At>
      <div className="label abs" style={{ right: 21, top: 509 }}>Click a day to open it and correct it</div>
    </Card>
  );
}

function Totals({ habits, one, color }) {
  const list = one ? [one] : habits;
  const year = range(list, new Date(YEAR, 0, 1, 12), TODAY);
  const stats = one
    ? [['Current streak', streakOf(one), 'days'], ['Longest streak', longestStreak(one), 'days'], ['Days done', year.done, `of ${year.total} due`], ['Completion', year.pct, '% this year'], ['Check-ins', checkins(list), 'since the start']]
    : [['Perfect days in a row', perfectRun(habits), 'right now'], ['Perfect days', perfectCount(habits), 'since the start'], ['Check-ins', checkins(habits).toLocaleString('en-US'), 'since the start'], ['Completion', year.pct, '% this year'], ['Longest streak', Math.max(0, ...habits.map(longestStreak)), 'days']];
  const months = MONTHS.map((_, m) => range(list, new Date(YEAR, m, 1, 12), day(new Date(YEAR, m + 1, 1, 12), -1)).pct);
  return (
    <Card x={957} y={64} w={298} h={679}>
      <At x={18} y={18} className="label">{one ? one.name : 'All habits'}</At>
      <div className="abs" style={{ right: 20, top: 54 }}><Icon name="flame" style={{ width: 24, height: 24, ...bigFlame }} /></div>
      {stats.map(([title, value, note], i) => (
        <div key={title} className="stat" style={{ top: 46 + i * 71, borderBottomWidth: i === 4 ? 0 : 1 }}>
          <span>{title}</span>
          <div>{value}<small>{note}</small></div>
        </div>
      ))}
      <At x={18} y={525} className="label">Month by month</At>
      {months.map((p, i) => (
        <div key={i}>
          <div className="vbar" style={{ left: 18 + i * 22, top: 548, width: 18, height: 92, '--c': color }}><i style={{ height: `${p}%` }} /></div>
          <At x={18 + i * 22} y={646} className="label" style={{ width: 18, textAlign: 'center' }}>{MONTHS[i][0]}</At>
        </div>
      ))}
    </Card>
  );
}

function Milestones({ habits }) {
  const best = Math.max(0, ...habits.map(longestStreak));
  const total = checkins(habits);
  const perfect = perfectCount(habits);
  const stones = [['One week', best, 7, 'coral', 'flame'], ['Thirty days', best, 30, 'coral', 'flame'], ['One hundred days', best, 100, 'coral', 'flame'], ['500 check-ins', total, 500, 'sky', 'check'], ['1,000 check-ins', total, 1000, 'sky', 'check'], ['2,500 check-ins', total, 2500, 'sky', 'check'], ['25 perfect days', perfect, 25, 'mint', 'star'], ['100 perfect days', perfect, 100, 'mint', 'star']];
  return (
    <Card x={25} y={624} w={914} h={119}>
      <At x={18} y={40} className="label">Milestones</At>
      <At x={18} y={56} className="num" style={{ fontSize: 19 }}>
        {stones.filter(([, v, g]) => v >= g).length}<span style={{ color: 'var(--muted)' }}>/8</span>
      </At>
      {stones.map(([title, value, goal, c, icon], i) => {
        const got = value >= goal;
        return (
          <div key={title} className={`stone ${got ? 'got' : ''}`} style={{ left: 98 + i * 100.4, '--c': COLORS[c] }}>
            <i><Icon name={got ? icon : 'lock'} /></i>
            {title}
            {!got && <div className="bar"><i style={{ width: `${(value / goal) * 100}%` }} /></div>}
          </div>
        );
      })}
    </Card>
  );
}

export default function Year({ habits, accent, onOpen }) {
  const [filter, setFilter] = useState('all');
  const one = habits.find((h) => h.id === filter);
  const color = COLORS[one ? one.color : accent];
  return (
    <>
      <Heatmap habits={habits} one={one} color={color} onFilter={setFilter} onOpen={onOpen} />
      <Totals habits={habits} one={one} color={color} />
      <Milestones habits={habits} />
    </>
  );
}
