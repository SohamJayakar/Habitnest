import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon, Streak } from '../components/ui.jsx';
import { TODAY, day, fromKey, key, short } from '../lib/dates.js';
import { COLORS, daysLabel, dueOn, isDone, range, streakOf } from '../lib/habits.js';

const PICK = ['sunrise', 'brain', 'activity', 'droplets', 'book-open', 'languages', 'pen-line', 'mountain', 'footprints', 'dumbbell', 'bike', 'heart-pulse', 'leaf', 'salad', 'apple', 'coffee', 'bed', 'phone', 'smartphone', 'pill', 'music', 'guitar', 'palette', 'wallet', 'sparkles', 'star'];
const IDEAS = [['Stretch', 'sparkles', 'mint'], ['Walk 8,000 steps', 'footprints', 'lime'], ['No phone in bed', 'smartphone', 'violet'], ['Strength training', 'dumbbell', 'coral'], ['Eat a vegetable', 'salad', 'lime'], ['Practise guitar', 'guitar', 'amber']];
const BLANK = { name: '', type: 'yes', goal: 1, time: 'Any time', icon: 'sparkles', color: 'lime', days: [0, 1, 2, 3, 4, 5, 6] };

function HabitList({ habits, newId, onReorder, onDelete, onEdit, onNew }) {
  const [dragId, setDragId] = useState(null);
  const rows = useRef(null);
  const activePointer = useRef(null);
  const previousPositions = useRef(null);

  useEffect(() => {
    if (newId && rows.current) rows.current.scrollTop = rows.current.scrollHeight;
  }, [newId]);

  useLayoutEffect(() => {
    const previous = previousPositions.current;
    previousPositions.current = null;
    if (!previous || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const row of rows.current?.querySelectorAll('[data-habit-id]') ?? []) {
      const before = previous.get(row.dataset.habitId);
      if (!before) continue;
      const after = row.getBoundingClientRect();
      const x = before.left - after.left;
      const y = before.top - after.top;
      if (!x && !y) continue;
      row.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'translate(0, 0)' }],
        { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    }
  }, [habits]);

  const moveDraggedHabit = (overRow, clientY) => {
    const active = activePointer.current;
    const overId = overRow.dataset.habitId;
    if (!active || !overId || overId === active.id) return;
    const from = habits.findIndex((h) => h.id === active.id);
    const to = habits.findIndex((h) => h.id === overId);
    if (from < 0 || to < 0) return;
    const box = overRow.getBoundingClientRect();
    const after = clientY > box.top + box.height / 2;
    if ((from < to && !after) || (from > to && after)) return;
    const next = [...habits];
    next.splice(to, 0, ...next.splice(from, 1));
    previousPositions.current = new Map(
      [...(rows.current?.querySelectorAll('[data-habit-id]') ?? [])]
        .map((row) => [row.dataset.habitId, row.getBoundingClientRect()]),
    );
    onReorder(next);
  };

  const startPointerDrag = (e, id) => {
    if (e.button !== 0) return;
    e.preventDefault();
    activePointer.current = { id, pointerId: e.pointerId };
    rows.current?.setPointerCapture(e.pointerId);
    setDragId(id);
  };

  const movePointerDrag = (e) => {
    if (activePointer.current?.pointerId !== e.pointerId) return;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-habit-id]');
    if (target && rows.current?.contains(target)) moveDraggedHabit(target, e.clientY);
  };

  const endPointerDrag = (e) => {
    if (activePointer.current?.pointerId !== e.pointerId) return;
    activePointer.current = null;
    setDragId(null);
  };

  return (
    <section className="card habit-list-card">
      <div className="section-heading">
        <div>
          <div className="label">{habits.length} habits · {dueOn(habits, TODAY).length} due today</div>
          <h1>Habits</h1>
        </div>
        <button className="soft" onClick={onNew}><Icon name="plus" />New habit</button>
      </div>
      <div className="habit-table">
        <div className="habit-table-head label">
          <span>Habit</span><span>Days</span><span>Last 30 days</span><span>Rate</span><span>Streak</span>
        </div>
        <div className="habit-rows" ref={rows}
          onPointerMove={movePointerDrag}
          onPointerUp={endPointerDrag}
          onPointerCancel={endPointerDrag}
          onLostPointerCapture={endPointerDrag}>
          {habits.map((h) => {
            const last30 = range([h], day(TODAY, -29), TODAY);
            return (
              <div key={h.id} data-habit-id={h.id} className={`row ${newId === h.id ? 'new' : ''} ${dragId === h.id ? 'drag' : ''}`} style={{ '--c': COLORS[h.color] }}>
                <span className="grip" aria-label="Drag to reorder"
                  onPointerDown={(e) => startPointerDrag(e, h.id)}>
                  <Icon name="grip-vertical" />
                </span>
                <div className="ico"><Icon name={h.icon} /></div>
                <button className="row-edit" title={`Edit ${h.name}`} onClick={() => onEdit(h)}>
                  <b>{h.name}</b>
                  <small>{h.type === 'yes' ? 'once' : `${h.goal} ${h.unit}`} · {h.time.toLowerCase()} · since {short(fromKey(h.since))}</small>
                  <Icon name="pen-line" />
                </button>
                <div className="dots">{[...'MTWTFSS'].map((c, i) => <i key={i} className={h.days.includes(i) ? 'y' : ''}>{c}</i>)}</div>
                <div className="spark">{Array.from({ length: 30 }, (_, i) => <i key={i} className={isDone(h, day(TODAY, i - 29)) ? 'y' : ''} />)}</div>
                <div className="rate">{last30.total ? <>{last30.pct}<small>%</small></> : '–'}</div>
                <Streak value={streakOf(h)} />
                <button className="del" aria-label={`Delete ${h.name}`} onClick={() => onDelete(h)}><Icon name="x" /></button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Segmented({ options, value, onPick, wrap = false }) {
  return (
    <div className={`seg ${wrap ? 'wrap' : ''}`}>
      {options.map(([v, label]) => <button key={v} className={value === v ? 'on' : ''} onClick={() => onPick(v)}>{label}</button>)}
    </div>
  );
}

function HabitForm({ inputRef, editingHabit, onSubmit, onCancel }) {
  const [form, setForm] = useState(BLANK);
  useEffect(() => {
    setForm(editingHabit ? {
      name: editingHabit.name,
      type: editingHabit.type,
      goal: editingHabit.goal,
      time: editingHabit.time,
      icon: editingHabit.icon,
      color: editingHabit.color,
      days: [...editingHabit.days],
    } : BLANK);
  }, [editingHabit]);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const color = COLORS[form.color];
  const dayName = form.days.length === 7 || ['01234', '56'].includes(form.days.join('')) ? daysLabel(form.days) : `${form.days.length} a week`;

  const submit = () => {
    if (onSubmit(form)) setForm(BLANK);
    else inputRef.current.focus();
  };
  const toggleDay = (i) => {
    const next = form.days.includes(i) ? form.days.filter((d) => d !== i) : [...form.days, i].sort();
    set({ days: next.length ? next : [i] });
  };
  const bump = (n) => form.type !== 'yes' && set({ goal: Math.max(1, form.goal + n * (form.type === 'min' ? 5 : 1)) });

  return (
    <section className="card habit-form-card">
      <div className="section-heading">
        <h2>{editingHabit ? 'Edit habit' : 'New habit'}</h2>
        <button className="form-cancel label" onClick={onCancel}>Cancel</button>
      </div>
      <div className="habit-form-content">
        <div className="habit-form-top">
          <div className="preview" style={{ '--c': color }}>
            <div className="ico"><Icon name={form.icon} /></div>
            <div className="meta">{form.time} · {dayName}</div>
            <h3>{form.name || 'New habit'}</h3>
            <div className="status">Done</div>
            <div className="tick"><Icon name="check" /></div>
          </div>
          <div className="form-primary">
            <input className="field" ref={inputRef} maxLength={24} placeholder="Name it" aria-label="Habit name" value={form.name}
              onChange={(e) => set({ name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && submit()} />
            <Segmented value={form.type} options={[['yes', 'Yes or no'], ['count', 'Count'], ['min', 'Minutes']]}
              onPick={(type) => set({ type, goal: type === 'yes' ? 1 : type === 'count' ? 8 : 10 })} />
            <div className="seg goal-control" style={{ opacity: form.type === 'yes' ? 0.45 : 1 }}>
              <button onClick={() => bump(-1)} aria-label="Decrease goal">−</button>
              <b className="num">{form.goal}</b>
              <button onClick={() => bump(1)} aria-label="Increase goal">+</button>
              <span>{form.type === 'min' ? 'min' : 'a day'}</span>
            </div>
            <Segmented wrap value={form.time} onPick={(time) => set({ time })}
              options={['Morning', 'Afternoon', 'Evening', 'Any time'].map((t) => [t, t])} />
          </div>
        </div>

        <div className="form-group">
          <div className="label">Ideas</div>
          <div className="ideas">
            {IDEAS.map(([name, icon, c]) => (
              <button key={name} style={{ '--c': COLORS[c] }} onClick={() => set({ name, icon, color: c })}><Icon name={icon} />{name}</button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <div className="label">Icon</div>
          <div className="icons">
            {PICK.map((i) => <button key={i} className={form.icon === i ? 'on' : ''} aria-label={i} onClick={() => set({ icon: i })}><Icon name={i} /></button>)}
          </div>
        </div>

        <div className="form-group form-color-days">
          <div>
            <div className="label">Colour · {form.color}</div>
            <div className="swatches">
              {Object.entries(COLORS).map(([name, c]) => <button key={name} className={form.color === name ? 'on' : ''} style={{ '--c': c }} aria-label={name} onClick={() => set({ color: name })} />)}
            </div>
          </div>
          <div>
            <div className="days-heading"><span className="label">Days · {dayName}</span>
              <div className="quick-days">
                {[['0123456', 'Every day'], ['01234', 'Weekdays'], ['56', 'Weekends']].map(([v, label]) => (
                  <button key={v} className="label" onClick={() => set({ days: [...v].map(Number) })}>{label}</button>
                ))}
              </div>
            </div>
            <div className="days" style={{ '--c': color }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((t, i) => <button key={t} className={form.days.includes(i) ? 'on' : ''} onClick={() => toggleDay(i)}>{t}</button>)}
            </div>
          </div>
        </div>
        <button className="form-submit" onClick={submit}>{editingHabit ? 'Save changes' : 'Add habit'}</button>
      </div>
    </section>
  );
}

export default function Habits({ habits, onHabits, notify }) {
  const [newId, setNewId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(habits.length === 0);
  const input = useRef(null);
  const editingHabit = habits.find((h) => h.id === editingId) || null;

  useEffect(() => {
    if (isFormOpen) input.current?.focus();
  }, [isFormOpen]);

  const submit = (form) => {
    const name = form.name.trim();
    if (!name) {
      notify('Name it first', 'Give the habit a name');
      return false;
    }
    const unit = form.type === 'min' ? 'min' : form.type === 'count' ? 'times' : '';
    if (editingHabit) {
      onHabits(habits.map((habit) => habit.id === editingHabit.id
        ? { ...habit, ...form, name, unit }
        : habit));
      setEditingId(null);
      setIsFormOpen(false);
      notify('Habit updated', name);
      return true;
    }
    const id = `h${Date.now()}`;
    onHabits([...habits, { ...form, name, id, unit, since: key(TODAY), log: {} }]);
    setNewId(id);
    setIsFormOpen(false);
    notify('Habit added', `${name} starts today`);
    return true;
  };
  const remove = (habit) => {
    if (window.confirm(`Delete "${habit.name}" and its history?`)) {
      onHabits(habits.filter((h) => h.id !== habit.id));
      if (editingId === habit.id) setEditingId(null);
    }
  };

  return (
    <section className={`view habits-view ${isFormOpen ? 'form-open' : ''}`}>
      <HabitList habits={habits} newId={newId} onReorder={onHabits} onDelete={remove}
        onEdit={(habit) => { setEditingId(habit.id); setIsFormOpen(true); }}
        onNew={() => { setEditingId(null); setIsFormOpen(true); }} />
      {isFormOpen && <button className="sheet-backdrop" aria-label="Close habit form" onClick={() => { setEditingId(null); setIsFormOpen(false); }} />}
      <HabitForm inputRef={input} editingHabit={editingHabit} onSubmit={submit}
        onCancel={() => { setEditingId(null); setIsFormOpen(false); }} />
    </section>
  );
}
