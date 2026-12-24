import HabitCard from '../components/HabitCard.jsx';
import { At, Card, Icon, bigFlame } from '../components/ui.jsx';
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
    <>
      <button className="arrow" style={{ left: 510 }} aria-label="Previous week" onClick={() => shift(-1)}><Icon name="chevron-left" /></button>
      {Array.from({ length: 7 }, (_, i) => {
        const d = day(monday, i);
        const due = dueOn(habits, d);
        const pct = due.length ? (due.filter((h) => isDone(h, d)).length / due.length) * 100 : 0;
        return (
          <button key={key(d)} className={`weekday ${key(d) === key(date) ? 'on' : ''}`} style={{ left: 550 + i * 46.4 }} disabled={d > TODAY} onClick={() => onDate(d)}>
            {'MTWTFSS'[i]}
            <div className="dayring" style={{ '--p': pct }}><span>{d.getDate()}</span></div>
          </button>
        );
      })}
      <button className="arrow" style={{ left: 874 }} aria-label="Next week" disabled={week >= 0} onClick={() => shift(1)}><Icon name="chevron-right" /></button>
    </>
  );
}

function TodayRing({ due, date }) {
  const done = due.filter((h) => isDone(h, date)).length;
  const r = 85;
  const c = 2 * Math.PI * r;
  const segment = c / (due.length || 1);
  return (
    <Card x={928} y={64} w={327} h={300}>
      <svg className="abs" style={{ left: 58, top: -4 }} width="210" height="210" fill="none" strokeWidth="13" strokeLinecap="round">
        {due.map((h, i) => {
          const on = isDone(h, date);
          return (
            <circle key={h.id} cx="105" cy="105" r={r} stroke={on ? COLORS[h.color] : '#343437'}
              strokeDasharray={`${Math.max(segment - 22, 4)} ${c}`} strokeDashoffset={-i * segment - 11} transform="rotate(-90 105 105)"
              style={on ? { filter: `drop-shadow(0 0 7px ${COLORS[h.color]}99)` } : undefined} />
          );
        })}
      </svg>
      <At x={0} y={68} style={{ width: '100%', textAlign: 'center' }}>
        <span className="num" style={{ fontSize: 48 }}>{done}</span>
        <span className="num" style={{ fontSize: 22, color: 'var(--muted)' }}>/{due.length}</span>
      </At>
      <At x={0} y={126} className="label" style={{ width: '100%', textAlign: 'center' }}>
        {due.length > 0 && done === due.length ? 'Perfect day' : `Done ${key(date) === key(TODAY) ? 'today' : short(date)}`}
      </At>
      <div className="chips">
        {due.map((h) => <span key={h.id} className={`chip ${isDone(h, date) ? 'done' : ''}`} style={{ '--c': COLORS[h.color] }}>{h.name}</span>)}
      </div>
    </Card>
  );
}

function Stats({ habits }) {
  const run = perfectRun(habits);
  const perfect = perfectCount(habits);
  const points = checkins(habits) * 10 + perfect * 20;
  const level = Math.floor(points / 1000) + 1;
  const goal = perfect < 25 ? 25 : perfect < 100 ? 100 : perfect < 200 ? 200 : 365;
  return (
    <>
      <Card x={928} y={378} w={327} h={98}>
        <At x={18} y={20}>
          <div style={{ width: 52, height: 56, borderRadius: 14, background: 'var(--soft)', display: 'grid', placeItems: 'center' }}>
            <Icon name="flame" style={{ width: 30, height: 30, ...bigFlame }} />
          </div>
        </At>
        <At x={84} y={12} className="num" style={{ fontSize: 34 }}>{run}</At>
        <At x={run > 9 ? 128 : 110} y={32} style={{ fontWeight: 600, fontSize: 12, lineHeight: 1.25 }}>perfect days<br />in a row</At>
        <At x={84} y={68} className="label">{run >= 3 ? 'Keep the run going' : 'Start a new run'}</At>
      </Card>
      <Card x={928} y={491} w={327} h={118}>
        <At x={18} y={16} className="label">Level</At>
        <At x={18} y={30} className="num" style={{ fontSize: 28 }}>{level}</At>
        <div className="abs" style={{ right: 18, top: 24, textAlign: 'right' }}>
          <div className="num" style={{ fontSize: 18 }}>{points.toLocaleString('en-US')}</div>
          <div className="label">points</div>
        </div>
        <div className="bar abs" style={{ left: 18, right: 18, top: 70 }}><i style={{ width: `${(points % 1000) / 10}%` }} /></div>
        <At x={18} y={89} className="label">{(1000 - (points % 1000)).toLocaleString('en-US')} points to level {level + 1}</At>
      </Card>
      <Card x={928} y={624} w={327} h={65}>
        <At x={17} y={13}>
          <div style={{ width: 37, height: 37, borderRadius: '50%', background: 'var(--soft)', display: 'grid', placeItems: 'center' }}><Icon name="medal" /></div>
        </At>
        <At x={70} y={17} style={{ fontWeight: 700, fontSize: 12 }}>{goal} perfect days</At>
        <div className="label abs" style={{ right: 18, top: 19 }}>{Math.max(goal - perfect, 0)} to go</div>
        <div className="bar abs" style={{ left: 70, right: 18, top: 43, height: 5, '--c': COLORS.amber }}><i style={{ width: `${Math.min((perfect / goal) * 100, 100)}%` }} /></div>
      </Card>
    </>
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
    <>
      <At x={25} y={66} className="label">Week {isoWeek(date)} · Hello Alex</At>
      <At x={25} y={83} style={{ font: '700 34px var(--head)', letterSpacing: '-.015em', whiteSpace: 'nowrap' }}>
        {DAYS[date.getDay()]}, {date.getDate()} {MONTHS[date.getMonth()]}
      </At>
      <At x={25} y={132} style={{ color: 'var(--muted)', width: 470, whiteSpace: 'nowrap', overflow: 'hidden' }}>{message}</At>
      <WeekStrip habits={habits} date={date} onDate={onDate} />
      <div className="grid">
        {habits.filter((h) => h.days.includes(weekday(date))).map((h) => (
          <HabitCard key={`${h.id}-${key(date)}`} habit={h} date={date} onChange={onChange} />
        ))}
        <button className="add" onClick={onNew}><i><Icon name="plus" /></i>New habit</button>
      </div>
      <TodayRing due={due} date={date} />
      <Stats habits={habits} />
    </>
  );
}
