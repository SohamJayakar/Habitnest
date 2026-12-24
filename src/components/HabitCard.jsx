import { useState } from 'react';
import { Icon, Streak } from './ui.jsx';
import { day } from '../lib/dates.js';
import { COLORS, daysLabel, isDone, streakOf, valueOn } from '../lib/habits.js';

export default function HabitCard({ habit, date, onChange }) {
  const [pop, setPop] = useState(false);
  const value = valueOn(habit, date);
  const done = value >= habit.goal;
  const fill = habit.type === 'count' && !done ? value / habit.goal : 0;

  const change = (next) => {
    if (!done && next >= habit.goal) setPop(true);
    onChange(habit.id, next);
  };
  const tap = () => {
    if (habit.type === 'count') change(done ? value : value + 1);
    else change(done ? 0 : habit.goal);
  };
  const step = (e, next) => {
    e.stopPropagation();
    change(next);
  };

  return (
    <article
      className={`habit ${done ? 'done' : ''} ${fill > 0.6 ? 'filled' : ''} ${pop ? 'pop' : ''}`}
      style={{ '--c': COLORS[habit.color], '--f': `${fill * 76}%` }}
      tabIndex={0}
      onClick={tap}
      onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && tap()}
      onAnimationEnd={(e) => e.target === e.currentTarget && setPop(false)}
    >
      {fill > 0 && (
        <div className="fill">
          <svg viewBox="0 0 400 12" preserveAspectRatio="none">
            <path d="M0 6Q50 0 100 6T200 6T300 6T400 6V12H0Z" />
          </svg>
        </div>
      )}
      <div className="ico"><Icon name={habit.icon} /></div>
      <Streak value={streakOf(habit)} />
      <div className="dashes">
        {Array.from({ length: 7 }, (_, i) => <i key={i} className={isDone(habit, day(date, i - 6)) ? 'y' : ''} />)}
      </div>
      <div className="meta">{habit.time} · {daysLabel(habit.days)}</div>
      <h3>{habit.name}</h3>
      {habit.type === 'yes' ? (
        <div className="status">{done ? 'Done' : 'Tap when done'}</div>
      ) : (
        <>
          <div className="count">{value}<small>/ {habit.goal} {habit.unit}</small></div>
          {habit.type === 'count' ? (
            <button className="mini" style={{ right: 65 }} aria-label="Remove one" onClick={(e) => step(e, value - 1)}><Icon name="minus" /></button>
          ) : (
            <button className="mini" style={{ right: 65 }} aria-label="Undo" onClick={(e) => step(e, 0)}><Icon name="rotate-ccw" /></button>
          )}
        </>
      )}
      <div className="tick">
        {done ? <Icon name="check" /> : habit.type === 'count' ? <Icon name="plus" /> : null}
      </div>
    </article>
  );
}
