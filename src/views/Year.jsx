import { useEffect, useState } from 'react';
import { CountUp, Icon, Streak } from '../components/ui.jsx';
import { MONTHS, TODAY, YEAR, day, key, short } from '../lib/dates.js';
import { COLORS, checkins, isDone, isDue, longestStreak, perfectCount, perfectRun, range, streakOf } from '../lib/habits.js';

const cellStyle = (ratio, color) =>
  ratio > 0 ? { background: `color-mix(in srgb,${color} ${ratio >= 1 ? 100 : Math.round(20 + ratio * 50)}%,#313134)` } : {};

function useReplay() {
  const [run, setRun] = useState(0);
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    if (!run) return undefined;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) {
      setProgress(1);
      return undefined;
    }
    const started = performance.now();
    let frame;
    const onPreferenceChange = (event) => {
      if (!event.matches) return;
      window.cancelAnimationFrame(frame);
      setProgress(1);
    };
    preference.addEventListener('change', onPreferenceChange);
    const step = (now) => {
      const p = Math.max(0, Math.min((now - started) / 2600, 1));
      setProgress(p);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener('change', onPreferenceChange);
    };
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
  const months = [];

  for (let m = 0; m < 12; m++) {
    let done = 0;
    let total = 0;
    const cells = [];
    const daysInMonth = new Date(YEAR, m + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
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
          title={`${short(date)}: ${n}/${due.length}`} aria-label={`${short(date)}: ${n} of ${due.length} habits done`}
          disabled={future} onClick={() => onOpen(date)}
          style={visible && due.length ? cellStyle(n / due.length, color) : undefined} />,
      );
    }
    months.push({ month: MONTHS[m], percent: total ? Math.round((done / total) * 100) : 0, cells });
  }

  return (
    <section className="card heatmap-card">
      <div className="section-heading heatmap-heading">
        <div>
          <div className="year-title"><strong className="num">{YEAR}</strong><div><div className="label">{one ? one.name : 'All habits'} · day {elapsed}</div>
            <div><b className="num">{Math.round((one ? doneDays : count) * progress).toLocaleString('en-US')}</b> {one ? 'days done' : 'check-ins'} this year</div></div>
          </div>
          <div className="filters">
            <button className={one ? '' : 'on'} onClick={() => onFilter('all')}>All habits</button>
            {habits.map((h) => (
              <button key={h.id} className={one?.id === h.id ? 'on' : ''} style={{ '--c': COLORS[h.color], '--f': COLORS[h.color] }} onClick={() => onFilter(h.id)}>
                <Icon name={h.icon} />{h.name}
              </button>
            ))}
          </div>
        </div>
        <button className="replay-button" onClick={replay}><Icon name="play" />Replay the year</button>
      </div>
      <div className="heatmap-scroll">
        <div className="heatmap-days">
          <span />
          {Array.from({ length: 31 }, (_, i) => <span key={i}>{i % 2 === 0 ? i + 1 : ''}</span>)}
          <span>Done</span>
        </div>
        <div className="heatmap-months">
          {months.map(({ month, percent, cells }) => (
            <div className="heatmap-month" key={month}>
              <span className="heatmap-month-label">{month.slice(0, 3).toUpperCase()}</span>
              <div className="heatmap-cells">{cells}</div>
              <span className="heatmap-percent">{percent}%</span>
            </div>
          ))}
        </div>
      </div>
      <div className="heatmap-legend"><span className="label">Less</span>{[0, 0.4, 1].map((r) => <i key={r} className="cell" style={cellStyle(r, color)} />)}
        <span className="label">{one ? 'Done' : 'Perfect'}</span><span className="label legend-hint">Select a day to open and correct it</span>
      </div>
    </section>
  );
}

function Totals({ habits, one, color }) {
  const list = one ? [one] : habits;
  const year = range(list, new Date(YEAR, 0, 1, 12), TODAY);
  const stats = one
    ? [['Current streak', streakOf(one), 'days'], ['Longest streak', longestStreak(one), 'days'], ['Days done', year.done, `of ${year.total} due`], ['Completion', year.pct, '% this year'], ['Check-ins', checkins(list), 'since the start']]
    : [['Perfect days in a row', perfectRun(habits), 'right now'], ['Perfect days', perfectCount(habits), 'since the start'], ['Check-ins', checkins(habits), 'since the start'], ['Completion', year.pct, '% this year'], ['Longest streak', Math.max(0, ...habits.map(longestStreak)), 'days']];
  const months = MONTHS.map((_, m) => range(list, new Date(YEAR, m, 1, 12), day(new Date(YEAR, m + 1, 1, 12), -1)).pct);
  return (
    <section className="card year-totals">
      <div className="section-heading">
        <div><div className="label">{one ? one.name : 'All habits'}</div><Streak value={one ? streakOf(one) : perfectRun(habits)} /></div>
        <Icon name="flame" style={{ width: 24, height: 24, color: '#ff7a45', fill: '#ff9b45' }} />
      </div>
      <div className="year-stat-list">
        {stats.map(([title, value, note]) => (
          <div key={title} className="year-stat">
            <span>{title}</span>
            <div className="num"><CountUp value={value} /><small>{note}</small></div>
          </div>
        ))}
      </div>
      <div className="label">Month by month</div>
      <div className="month-chart">
        {months.map((p, i) => (
          <div className="month-chart-column" key={i}>
            <div className="vbar" style={{ '--c': color }}><i style={{ height: `${p}%` }} /></div>
            <span className="label">{MONTHS[i][0]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Milestones({ habits }) {
  const best = Math.max(0, ...habits.map(longestStreak));
  const total = checkins(habits);
  const perfect = perfectCount(habits);
  const stones = [['One week', best, 7, 'coral', 'flame'], ['Thirty days', best, 30, 'coral', 'flame'], ['One hundred days', best, 100, 'coral', 'flame'], ['500 check-ins', total, 500, 'sky', 'check'], ['1,000 check-ins', total, 1000, 'sky', 'check'], ['2,500 check-ins', total, 2500, 'sky', 'check'], ['25 perfect days', perfect, 25, 'mint', 'star'], ['100 perfect days', perfect, 100, 'mint', 'star']];
  return (
    <section className="card milestone-card">
      <div className="milestone-total"><div className="label">Milestones</div><div className="num"><CountUp value={stones.filter(([, v, g]) => v >= g).length} /><span> /8</span></div></div>
      <div className="milestone-grid">
        {stones.map(([title, value, goal, c, icon]) => {
          const got = value >= goal;
          return (
            <div key={title} className={`stone ${got ? 'got' : ''}`} style={{ '--c': COLORS[c] }}>
              <i><Icon name={got ? icon : 'lock'} /></i>
              <span>{title}</span>
              {!got && <div className="bar"><i style={{ width: `${Math.min((value / goal) * 100, 100)}%` }} /></div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Year({ habits, accent, onOpen }) {
  const [filter, setFilter] = useState('all');
  const one = habits.find((h) => h.id === filter);
  const color = COLORS[one ? one.color : accent];
  return (
    <section className="view year-view">
      <div className="year-layout">
        <Heatmap habits={habits} one={one} color={color} onFilter={setFilter} onOpen={onOpen} />
        <Totals habits={habits} one={one} color={color} />
        <Milestones habits={habits} />
      </div>
    </section>
  );
}
