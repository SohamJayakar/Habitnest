import HabitCard from '../components/HabitCard.jsx';
import { CountUp, Icon, Ring, Streak } from '../components/ui.jsx';
import { DAYS, MONTHS, TODAY, day, isoWeek, key, short, weekday, weekOffset } from '../lib/dates.js';
import { COLORS, checkins, dueOn, isDone, perfectCount, perfectRun } from '../lib/habits.js';

function WeekStrip({ habits, date, onDate }) {
  const week = weekOffset(date);
  const monday = day(TODAY, week * 7 - weekday(TODAY));
  const shift = (n) => {
    const next = day(date, n * 7);
    onDate(next > TODAY ? TODAY : next);
  };
  return (
    <div className="week-strip">
      <button className="arrow" aria-label="Previous week" onClick={() => shift(-1)}><Icon name="chevron-left" /></button>
      <div className="week-days">
        {Array.from({ length: 7 }, (_, i) => {
          const d = day(monday, i);
          const due = dueOn(habits, d);
          const pct = due.length ? (due.filter((h) => isDone(h, d)).length / due.length) * 100 : 0;
          return (
            <button key={key(d)} className={`weekday ${key(d) === key(date) ? 'on' : ''}`} style={{ '--p': pct }} disabled={d > TODAY} onClick={() => onDate(d)}>
              {'MTWTFSS'[i]}
              <div className="dayring"><span>{d.getDate()}</span></div>
            </button>
          );
        })}
      </div>
      <button className="arrow" aria-label="Next week" disabled={week >= 0} onClick={() => shift(1)}><Icon name="chevron-right" /></button>
    </div>
  );
}

function TodayRing({ due, date }) {
  const done = due.filter((h) => isDone(h, date)).length;
  const r = 85;
  const c = 2 * Math.PI * r;
  const segment = c / (due.length || 1);
  return (
    <section className="card today-summary">
      <div className="today-ring">
        <svg viewBox="0 0 210 210" fill="none" strokeWidth="13" strokeLinecap="round">
          {due.map((h, i) => {
            const on = isDone(h, date);
            return (
              <g key={h.id} transform="rotate(-90 105 105)">
                <circle className="today-ring-track" cx="105" cy="105" r={r} stroke="#343437"
                  strokeDasharray={`${Math.max(segment - 22, 4)} ${c}`} strokeDashoffset={-i * segment - 11} />
                <circle className="today-ring-progress" cx="105" cy="105" r={r} stroke={COLORS[h.color]}
                  strokeDasharray={`${on ? Math.max(segment - 22, 4) : 0} ${c}`} strokeDashoffset={-i * segment - 11}
                  style={on ? { filter: `drop-shadow(0 0 7px ${COLORS[h.color]}99)` } : undefined} />
              </g>
            );
          })}
        </svg>
        <div className="today-ring-count">
          <div><CountUp className="num" value={done} /><span className="num total">/<CountUp value={due.length} /></span></div>
          <span className="label">{due.length > 0 && done === due.length ? 'Perfect day' : `Done ${key(date) === key(TODAY) ? 'today' : short(date)}`}</span>
        </div>
      </div>
      <div className="chips">
        {due.map((h) => <span key={h.id} className={`chip ${isDone(h, date) ? 'done' : ''}`} style={{ '--c': COLORS[h.color] }}>{h.name}</span>)}
      </div>
    </section>
  );
}

function Stats({ habits }) {
  const run = perfectRun(habits);
  const perfect = perfectCount(habits);
  const points = checkins(habits) * 10 + perfect * 20;
  const level = Math.floor(points / 1000) + 1;
  const goal = perfect < 25 ? 25 : perfect < 100 ? 100 : perfect < 200 ? 200 : 365;
  return (
    <div className="today-stats">
      <section className="card streak-stat">
        <div className="stat-icon"><Icon name="flame" style={{ width: 30, height: 30, color: '#ff7a45', fill: '#ff9b45' }} /></div>
        <div className="streak-stat-copy">
          <div className="streak-stat-value"><CountUp className="num" value={run} /><span>perfect days<br />in a row</span></div>
          <div className="label">{run >= 3 ? 'Keep the run going' : 'Start a new run'}</div>
        </div>
      </section>
      <section className="card level-stat">
        <div className="stat-topline"><span className="label">Level</span><span className="label">{points.toLocaleString('en-US')} points</span></div>
        <div className="stat-topline"><CountUp className="num level-value" value={level} /><CountUp className="num points-value" value={points} /></div>
        <div className="bar"><i style={{ width: `${(points % 1000) / 10}%` }} /></div>
        <div className="label">{(1000 - (points % 1000)).toLocaleString('en-US')} points to level {level + 1}</div>
      </section>
      <section className="card milestone-stat">
        <div className="stat-icon small"><Icon name="medal" /></div>
        <div className="milestone-copy">
          <div className="stat-topline"><b><CountUp value={goal} /> perfect days</b><span className="label"><CountUp value={Math.max(goal - perfect, 0)} /> to go</span></div>
          <div className="bar" style={{ '--c': COLORS.amber }}><i style={{ width: `${Math.min((perfect / goal) * 100, 100)}%` }} /></div>
        </div>
      </section>
    </div>
  );
}

export default function Today({ habits, date, onDate, onChange, onNew }) {
  const due = dueOn(habits, date);
  const left = due.filter((h) => !isDone(h, date));
  const message = !due.length
    ? 'Nothing due. Enjoy the rest.'
    : left.length
      ? `${left.length} habit${left.length > 1 ? 's' : ''} left: ${left.slice(0, 3).map((h) => h.name).join(', ')}`
      : 'Everything due is done. See you tomorrow.';

  return (
    <section className="view today-view">
      <div className="today-layout">
        <div className="today-main">
          <div className="today-heading">
            <div>
              <div className="label">Week {isoWeek(date)} · Hello Alex</div>
              <h1>{DAYS[date.getDay()]}, {date.getDate()} {MONTHS[date.getMonth()]}</h1>
              <p>{message}</p>
            </div>
            <WeekStrip habits={habits} date={date} onDate={onDate} />
          </div>
          <div className="habit-grid">
            {habits.filter((h) => h.days.includes(weekday(date))).map((h) => (
              <HabitCard key={`${h.id}-${key(date)}`} habit={h} date={date} onChange={onChange} />
            ))}
            <button className="add" onClick={onNew}><i><Icon name="plus" /></i>New habit</button>
          </div>
        </div>
        <aside className="today-sidebar">
          <TodayRing due={due} date={date} />
          <Stats habits={habits} />
        </aside>
      </div>
    </section>
  );
}
