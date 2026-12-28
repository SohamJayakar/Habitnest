import { useState } from 'react';
import { CountUp, Icon, Ring, Streak } from './ui.jsx';
import { TODAY } from '../lib/dates.js';
import { COLORS, dueOn, isDone, perfectRun } from '../lib/habits.js';

const TABS = [
  ['today', 'calendar', 'Today'],
  ['habits', 'list-checks', 'Habits'],
  ['year', 'grid-3x3', 'Year'],
  ['insights', 'chart-column', 'Insights'],
];
const ACCENTS = ['lime', 'mint', 'sky', 'violet', 'pink', 'coral', 'amber'];

export default function Header({ view, onView, habits, onAccent, onReset, onClear }) {
  const [menu, setMenu] = useState(null);
  const due = dueOn(habits, TODAY);
  const done = due.filter((h) => isDone(h, TODAY)).length;
  const toggle = (name) => setMenu((m) => (m === name ? null : name));
  const pick = (action) => {
    action();
    setMenu(null);
  };

  return (
    <header>
      <div className="logo"><i><Icon name="leaf" /></i>Habitnest</div>
      <nav>
        {TABS.map(([id, icon, label]) => (
          <button key={id} className={view === id ? 'on' : ''} onClick={() => onView(id)}>
            <Icon name={icon} />{label}
          </button>
        ))}
      </nav>
      <div className="right">
        <div className="pill">
          <Ring size={26} r={10} width={4} pct={due.length ? (done / due.length) * 100 : 0} color="#fff" />
          <b><CountUp value={done} />/<CountUp value={due.length} /></b>today
        </div>
        <div className="pill" style={{ paddingLeft: 12 }}>
          <Streak value="" /><b>{perfectRun(habits)}</b>perfect days
        </div>
        <button className="round" aria-label="Accent colour" onClick={() => toggle('theme')}><Icon name="palette" /></button>
        <button className="round" aria-label="Settings" onClick={() => toggle('settings')}><Icon name="sliders-horizontal" /></button>
        <div className="avatar">A</div>
      </div>
      {menu && (
        <div id="menu">
          {menu === 'theme' && ACCENTS.map((c) => (
            <button key={c} onClick={() => pick(() => onAccent(c))}>
              <i style={{ '--c': COLORS[c] }} />{c[0].toUpperCase() + c.slice(1)}
            </button>
          ))}
          {menu === 'settings' && (
            <>
              <button onClick={() => {
                if (window.confirm('Reset sample data? This replaces all habits and history with the original sample data.')) pick(onReset);
              }}><Icon name="rotate-ccw" />Reset sample data</button>
              <button onClick={() => {
                if (window.confirm('Clear all history? This permanently removes every habit check-in and restarts tracking today.')) pick(onClear);
              }}><Icon name="x" />Clear all history</button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
