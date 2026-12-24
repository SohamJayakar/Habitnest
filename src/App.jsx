import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import { Icon } from './components/ui.jsx';
import Today from './views/Today.jsx';
import Habits from './views/Habits.jsx';
import Year from './views/Year.jsx';
import Insights from './views/Insights.jsx';
import { TODAY, key } from './lib/dates.js';
import { isPerfect, seed } from './lib/habits.js';
import { useStore } from './lib/useStore.js';
import { confetti } from './lib/confetti.js';

const VIEWS = ['today', 'habits', 'year', 'insights'];

/** Scales the fixed 1280×800 design to fit the window. */
function useScale() {
  const fit = () => Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  const [scale, setScale] = useState(fit);
  useEffect(() => {
    const onResize = () => setScale(fit());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

function useMidnightRefresh() {
  useEffect(() => {
    let timeout;
    const refresh = () => {
      window.clearTimeout(timeout);
      if (key(new Date()) !== key(TODAY)) {
        window.location.reload();
        return;
      }
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timeout = window.setTimeout(refresh, midnight.getTime() - now.getTime());
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh();
    };

    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);
}

/** 1–4 switches views; arrow keys move focus to the nearest control. */
function useKeyboard(setView) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (VIEWS[e.key - 1]) return setView(VIEWS[e.key - 1]);
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir) return;
      e.preventDefault();
      const items = [...document.querySelectorAll('main button:not(:disabled), main .habit, nav button')];
      const active = document.activeElement;
      if (!items.includes(active)) return items.find((x) => x.closest('main'))?.focus();
      const from = active.getBoundingClientRect();
      let best;
      let score = Infinity;
      for (const item of items) {
        if (item === active) continue;
        const to = item.getBoundingClientRect();
        const dx = to.x + to.width / 2 - from.x - from.width / 2;
        const dy = to.y + to.height / 2 - from.y - from.height / 2;
        const ahead = dx * dir[0] + dy * dir[1];
        if (ahead <= 2) continue;
        const s = ahead + 3 * Math.abs(dx * dir[1] + dy * dir[0]);
        if (s < score) [best, score] = [item, s];
      }
      best?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setView]);
}

export default function App() {
  const [store, setStore] = useStore();
  const [view, setView] = useState('today');
  const [date, setDate] = useState(TODAY);
  const [toast, setToast] = useState({ title: '', text: '', show: false });
  const timer = useRef(null);
  const scale = useScale();
  const { habits, accent } = store;
  useKeyboard(setView);
  useMidnightRefresh();

  const notify = useCallback((title, text) => {
    clearTimeout(timer.current);
    setToast({ title, text, show: true });
    timer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2600);
  }, []);

  const setHabits = (next) => setStore((s) => ({ ...s, habits: next, hasStarted: s.hasStarted || next.length > 0 }));
  const startFresh = () => {
    setStore((s) => ({ ...s, hasStarted: true }));
    setView('habits');
  };

  const setValue = (id, value) => {
    const next = habits.map((h) => {
      if (h.id !== id) return h;
      const log = { ...h.log };
      const clamped = Math.max(0, Math.min(h.goal, value));
      if (clamped) log[key(date)] = clamped;
      else delete log[key(date)];
      return { ...h, log };
    });
    if (!isPerfect(habits, date) && isPerfect(next, date)) {
      confetti();
      notify('Perfect day', 'Every habit done · +20 points');
    }
    setHabits(next);
  };

  const openDay = (d) => {
    setDate(d);
    setView('today');
  };

  return (
    <div id="stage" style={{ transform: `translate(-50%,-50%) scale(${scale})` }}>
      <Header view={view} onView={setView} habits={habits}
        onAccent={(a) => setStore((s) => ({ ...s, accent: a }))}
        onReset={() => setStore({ ...seed(), hasStarted: true })}
        onClear={() => setHabits(habits.map((h) => ({ ...h, log: {}, since: key(TODAY) })))} />
      <main>
        {!store.hasStarted ? (
          <section className="onboarding">
            <div className="onboarding-icon"><Icon name="sparkles" /></div>
            <div className="label">A little progress, every day</div>
            <h1>Make room for a new habit.</h1>
            <p>Start with a blank tracker and build your own routine, or explore Habitnest with clearly labeled sample data.</p>
            <div className="onboarding-actions">
              <button className="onboarding-primary" onClick={startFresh}><Icon name="plus" />Create your first habit</button>
              <button className="onboarding-secondary" onClick={() => setStore({ ...seed(), hasStarted: true })}>Explore with sample data</button>
            </div>
            <div className="onboarding-note">Your habits and check-ins are saved in this browser.</div>
          </section>
        ) : (
          <>
            {view === 'today' && <Today habits={habits} date={date} onDate={setDate} onChange={setValue} onNew={() => setView('habits')} />}
            {view === 'habits' && <Habits habits={habits} onHabits={setHabits} notify={notify} />}
            {view === 'year' && <Year habits={habits} accent={accent} onOpen={openDay} />}
            {view === 'insights' && <Insights habits={habits} accent={accent} />}
          </>
        )}
      </main>
      <footer>
        <div className="keys"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd><span>MOVE</span><kbd>↵</kbd><span>SELECT</span><kbd>1</kbd><span>–</span><kbd>4</kbd><span>VIEWS</span></div>
        <div>Your habits are saved in this browser</div>
      </footer>
      <div id="toast" className={toast.show ? 'show' : ''} role="status">
        <i><Icon name="check" /></i><b>{toast.title}</b>{toast.text}
      </div>
    </div>
  );
}
