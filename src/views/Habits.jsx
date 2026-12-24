import { useEffect, useRef, useState } from 'react';
import { At, Card, Icon, Streak } from '../components/ui.jsx';
import { TODAY, day, fromKey, key, short } from '../lib/dates.js';
import { COLORS, daysLabel, dueOn, isDone, range, streakOf } from '../lib/habits.js';

const PICK = ['sunrise', 'brain', 'activity', 'droplets', 'book-open', 'languages', 'pen-line', 'mountain', 'footprints', 'dumbbell', 'bike', 'heart-pulse', 'leaf', 'salad', 'apple', 'coffee', 'bed', 'phone', 'smartphone', 'pill', 'music', 'guitar', 'palette', 'wallet', 'sparkles', 'star'];
const IDEAS = [['Stretch', 'sparkles', 'mint'], ['Walk 8,000 steps', 'footprints', 'lime'], ['No phone in bed', 'smartphone', 'violet'], ['Strength training', 'dumbbell', 'coral'], ['Eat a vegetable', 'salad', 'lime'], ['Practise guitar', 'guitar', 'amber']];
const BLANK = { name: '', type: 'yes', goal: 1, time: 'Any time', icon: 'sparkles', color: 'lime', days: [0, 1, 2, 3, 4, 5, 6] };

function HabitList({ habits, newId, onReorder, onDelete, onEdit, onNew }) {
  const [dragId, setDragId] = useState(null);
  const rows = useRef(null);

  useEffect(() => {
    if (newId) rows.current.scrollTop = rows.current.scrollHeight;
  }, [newId]);

  const dragOver = (e, overId) => {
    if (!dragId) return;
    e.preventDefault();
    if (overId === dragId) return;
    const from = habits.findIndex((h) => h.id === dragId);
    const to = habits.findIndex((h) => h.id === overId);
    const box = e.currentTarget.getBoundingClientRect();
    const after = e.clientY > box.top + box.height / 2;
    if ((from < to && !after) || (from > to && after)) return;
    const next = [...habits];
    next.splice(to, 0, ...next.splice(from, 1));
    onReorder(next);
  };

  return (
    <Card x={25} y={64} w={814} h={679}>
      <At x={21} y={21} className="label">{habits.length} habits · {dueOn(habits, TODAY).length} due today</At>
      <At x={21} y={38} className="num" style={{ fontSize: 32 }}>Habits</At>
      <button className="soft abs" style={{ right: 22, top: 34 }} onClick={onNew}><Icon name="plus" />New habit</button>
      {[[110, 'Habit'], [307, 'Days'], [471, 'Last 30 days'], [700, 'Rate'], [752, 'Streak']].map(([x, t]) => <At key={t} x={x} y={88} className="label">{t}</At>)}
      <div className="abs" ref={rows} style={{ left: 0, right: 0, top: 110, bottom: 14, overflowY: 'auto', scrollbarWidth: 'none' }}>
        {habits.map((h) => {
          const last30 = range([h], day(TODAY, -29), TODAY);
          return (
            <div key={h.id} draggable className={`row ${newId === h.id ? 'new' : ''} ${dragId === h.id ? 'drag' : ''}`} style={{ '--c': COLORS[h.color] }}
              onDragStart={(e) => { e.dataTransfer.setData('text', ''); setDragId(h.id); }}
              onDragOver={(e) => dragOver(e, h.id)}
              onDragEnd={() => setDragId(null)}>
              <span className="grip"><Icon name="grip-vertical" /></span>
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
    </Card>
  );
}

function Segmented({ x, y, w, h, options, value, onPick, wrap }) {
  return (
    <div className={`seg ${wrap ? 'wrap' : ''}`} style={{ left: x, top: y, width: w, height: h }}>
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
    <Card x={857} y={64} w={398} h={679}>
      <At x={18} y={14} className="hn" style={{ fontSize: 19 }}>{editingHabit ? 'Edit habit' : 'New habit'}</At>
      {editingHabit && <button className="form-cancel label" onClick={onCancel}>Cancel</button>}
      <div className="preview" style={{ '--c': color }}>
        <div className="ico"><Icon name={form.icon} /></div>
        <div className="meta">{form.time} · {dayName}</div>
        <h3>{form.name || 'New habit'}</h3>
        <div className="status">Done</div>
        <div className="tick"><Icon name="check" /></div>
      </div>
      <input className="field" ref={inputRef} maxLength={24} placeholder="Name it" aria-label="Habit name" value={form.name}
        onChange={(e) => set({ name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      <Segmented x={199} y={98} w={180} h={39} value={form.type} options={[['yes', 'Yes or no'], ['count', 'Count'], ['min', 'Minutes']]}
        onPick={(type) => set({ type, goal: type === 'yes' ? 1 : type === 'count' ? 8 : 10 })} />
      <div className="seg" style={{ left: 199, top: 146, width: 180, height: 39, alignItems: 'center', justifyContent: 'space-around', opacity: form.type === 'yes' ? 0.45 : 1 }}>
        <button onClick={() => bump(-1)}>−</button>
        <b className="num">{form.goal}</b>
        <button onClick={() => bump(1)}>+</button>
        <span style={{ color: 'var(--muted)', fontSize: 11 }}>{form.type === 'min' ? 'min' : 'a day'}</span>
      </div>
      <Segmented wrap x={199} y={192} w={180} h={64} value={form.time} onPick={(time) => set({ time })}
        options={['Morning', 'Afternoon', 'Evening', 'Any time'].map((t) => [t, t])} />

      <At x={18} y={270} className="label">Ideas</At>
      <div className="ideas">
        {IDEAS.map(([name, icon, c]) => (
          <button key={name} style={{ '--c': COLORS[c] }} onClick={() => set({ name, icon, color: c })}><Icon name={icon} />{name}</button>
        ))}
      </div>

      <At x={18} y={366} className="label">Icon</At>
      <div className="icons">
        {PICK.map((i) => <button key={i} className={form.icon === i ? 'on' : ''} aria-label={i} onClick={() => set({ icon: i })}><Icon name={i} /></button>)}
      </div>

      <At x={18} y={452} className="label">Colour · {form.color}</At>
      <div className="swatches">
        {Object.entries(COLORS).map(([name, c]) => <button key={name} className={form.color === name ? 'on' : ''} style={{ '--c': c }} aria-label={name} onClick={() => set({ color: name })} />)}
      </div>

      <At x={18} y={515} className="label">Days · {dayName}</At>
      <div className="abs" style={{ right: 14, top: 511, display: 'flex', gap: 4 }}>
        {[['0123456', 'Every day'], ['01234', 'Weekdays'], ['56', 'Weekends']].map(([v, label]) => (
          <button key={v} className="label" style={{ padding: '4px 7px', color: 'var(--text)' }} onClick={() => set({ days: [...v].map(Number) })}>{label}</button>
        ))}
      </div>
      <div className="days" style={{ '--c': color }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((t, i) => <button key={t} className={form.days.includes(i) ? 'on' : ''} onClick={() => toggleDay(i)}>{t}</button>)}
      </div>
      <button className="abs" onClick={submit} style={{ left: 18, width: 361, top: 615, height: 45, borderRadius: 23, background: '#fff', color: 'var(--ink)', fontWeight: 700, fontSize: 14 }}>{editingHabit ? 'Save changes' : 'Add habit'}</button>
    </Card>
  );
}

export default function Habits({ habits, onHabits, notify }) {
  const [newId, setNewId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const input = useRef(null);
  const editingHabit = habits.find((h) => h.id === editingId) || null;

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
      notify('Habit updated', name);
      return true;
    }
    const id = `h${Date.now()}`;
    onHabits([...habits, { ...form, name, id, unit, since: key(TODAY), log: {} }]);
    setNewId(id);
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
    <>
      <HabitList habits={habits} newId={newId} onReorder={onHabits} onDelete={remove}
        onEdit={(habit) => { setEditingId(habit.id); input.current.focus(); }}
        onNew={() => { setEditingId(null); input.current.focus(); }} />
      <HabitForm inputRef={input} editingHabit={editingHabit} onSubmit={submit} onCancel={() => setEditingId(null)} />
    </>
  );
}
