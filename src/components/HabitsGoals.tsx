import { useState } from "react";
import type { FormEvent } from "react";
import { newId } from "../career";
import {
  activeHabits,
  archivedHabits,
  goalPercent,
  habitDays,
} from "../habits";
import { useStore } from "../store";
import { MAX_GOALS, MAX_HABITS } from "../types";
import type { Goal } from "../types";
import { fmtLong, todayKey } from "../utils";

/** The person's own habits (on top of the four plates) and goals with a number to reach. */
export function HabitsGoals() {
  const { data, dispatch } = useStore();
  const today = todayKey();
  const active = activeHabits(data.habits);
  const archived = archivedHabits(data.habits);
  const full = active.length >= MAX_HABITS;
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("");
  const [deadline, setDeadline] = useState("");
  const [adding, setAdding] = useState<string | null>(null); // goal id whose progress is being added to
  const [amount, setAmount] = useState("");

  const addHabit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n || full) return;
    dispatch({
      t: "habit-add",
      habit: {
        id: newId(),
        name: n.slice(0, 30),
        order: data.habits.reduce((m, h) => Math.max(m, h.order + 1), 0),
      },
    });
    setName("");
  };

  const saveName = (id: string) => {
    const n = editName.trim();
    if (n) dispatch({ t: "habit-edit", id, patch: { name: n.slice(0, 30) } });
    setEditing(null);
  };

  const addGoal = (e: FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    const num = Number(target.replace(/,/g, ""));
    if (
      !t ||
      !Number.isFinite(num) ||
      num <= 0 ||
      data.goals.length >= MAX_GOALS
    )
      return;
    const goal: Goal = {
      id: newId(),
      title: t.slice(0, 60),
      target: num,
      progress: 0,
      unit: unit.trim().slice(0, 12),
      ...(/^\d{4}-\d{2}-\d{2}$/.test(deadline) && { deadline }),
    };
    dispatch({ t: "goal-add", goal });
    setTitle("");
    setTarget("");
    setUnit("");
    setDeadline("");
  };

  const addProgress = (g: Goal) => {
    const n = Number(amount.replace(/,/g, ""));
    if (Number.isFinite(n) && n !== 0)
      dispatch({
        t: "goal-edit",
        goal: {
          ...g,
          progress: Math.max(0, Math.round((g.progress + n) * 100) / 100),
        },
      });
    setAdding(null);
    setAmount("");
  };

  return (
    <div className="cols">
      <section className="panel" aria-labelledby="habits-title">
        <h2 id="habits-title">Your habits</h2>
        <p className="note first">
          Up to {MAX_HABITS} of your own, shown on Today under the four plates.
          They don’t affect streaks or rewards.
        </p>
        {active.length === 0 ? (
          <p className="empty">
            None yet. Reading, prayer, calling family: add what matters to you.
          </p>
        ) : (
          <ul className="hg-list">
            {active.map((h, i) => (
              <li key={h.id}>
                {editing === h.id ? (
                  <>
                    <input
                      aria-label={`New name for ${h.name}`}
                      value={editName}
                      maxLength={30}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveName(h.id)}
                    />
                    <button className="btn" onClick={() => saveName(h.id)}>
                      Save
                    </button>
                  </>
                ) : (
                  <>
                    <b>{h.name}</b>
                    <small>
                      {habitDays(data, h.id, today, 7)} of the last 7 days
                    </small>
                    <span className="hg-actions">
                      <button
                        className="btn ghost"
                        aria-label={`Move ${h.name} up`}
                        disabled={i === 0}
                        onClick={() =>
                          dispatch({ t: "habit-move", id: h.id, dir: -1 })
                        }
                      >
                        ↑
                      </button>
                      <button
                        className="btn ghost"
                        aria-label={`Move ${h.name} down`}
                        disabled={i === active.length - 1}
                        onClick={() =>
                          dispatch({ t: "habit-move", id: h.id, dir: 1 })
                        }
                      >
                        ↓
                      </button>
                      <button
                        className="btn ghost"
                        aria-label={`Rename ${h.name}`}
                        onClick={() => {
                          setEditing(h.id);
                          setEditName(h.name);
                        }}
                      >
                        Rename
                      </button>
                      <button
                        className="btn ghost"
                        aria-label={`Archive ${h.name}`}
                        onClick={() =>
                          dispatch({
                            t: "habit-edit",
                            id: h.id,
                            patch: { archived: true },
                          })
                        }
                      >
                        Archive
                      </button>
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
        <form className="two" onSubmit={addHabit}>
          <label className="field">
            <span>New habit</span>
            <input
              value={name}
              maxLength={30}
              disabled={full}
              placeholder={
                full
                  ? `That’s ${MAX_HABITS}. Archive one to add another.`
                  : "e.g. Read 20 minutes"
              }
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button
            className="btn primary"
            type="submit"
            disabled={full || !name.trim()}
          >
            Add habit
          </button>
        </form>
        {archived.length > 0 && (
          <details>
            <summary>Archived ({archived.length})</summary>
            <ul className="hg-list">
              {archived.map((h) => (
                <li key={h.id}>
                  <b>{h.name}</b>
                  <button
                    className="btn ghost"
                    disabled={full}
                    aria-label={`Bring back ${h.name}`}
                    onClick={() =>
                      dispatch({
                        t: "habit-edit",
                        id: h.id,
                        patch: { archived: false },
                      })
                    }
                  >
                    Bring back
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className="panel" aria-labelledby="goals-title">
        <h2 id="goals-title">Your goals</h2>
        {data.goals.length === 0 && (
          <p className="empty">
            A number to reach, with a date if you like: save ₦200,000, read 12
            books, run 100 km.
          </p>
        )}
        {data.goals.map((g) => {
          const pct = goalPercent(g);
          const late =
            g.deadline != null && g.deadline < today && g.progress < g.target;
          return (
            <div key={g.id} className="hg-goal">
              <b>{g.title}</b>
              <div
                className="hg-bar"
                role="img"
                aria-label={`${g.title}: ${g.progress} of ${g.target} ${g.unit}, ${pct} percent`}
              >
                <i style={{ width: `${pct}%` }} />
              </div>
              <small>
                {g.progress} of {g.target} {g.unit} ({pct}%)
                {g.deadline ? `, by ${fmtLong(g.deadline)}` : ""}
                {late ? ", past its date" : ""}
                {g.progress >= g.target ? ", reached" : ""}
              </small>
              {adding === g.id ? (
                <div className="hg-list">
                  <label className="field">
                    <span>Add to “{g.title}” (a minus takes away)</span>
                    <input
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addProgress(g)}
                    />
                  </label>
                  <button className="btn" onClick={() => addProgress(g)}>
                    Add
                  </button>
                </div>
              ) : (
                <div className="hg-list">
                  <button
                    className="btn"
                    aria-label={`Add progress to ${g.title}`}
                    onClick={() => {
                      setAdding(g.id);
                      setAmount("");
                    }}
                  >
                    Add progress
                  </button>
                  <button
                    className="btn ghost"
                    aria-label={`Delete ${g.title}`}
                    onClick={() =>
                      window.confirm(`Delete the goal “${g.title}”?`) &&
                      dispatch({ t: "goal-del", id: g.id })
                    }
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {data.goals.length < MAX_GOALS ? (
          <form className="two" onSubmit={addGoal}>
            <label className="field">
              <span>Goal</span>
              <input
                value={title}
                maxLength={60}
                placeholder="e.g. Read 12 books"
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Target number</span>
              <input
                inputMode="decimal"
                value={target}
                placeholder="12"
                onChange={(e) => setTarget(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Unit (optional)</span>
              <input
                value={unit}
                maxLength={12}
                placeholder="books"
                onChange={(e) => setUnit(e.target.value)}
              />
            </label>
            <label className="field">
              <span>By (optional)</span>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </label>
            <button
              className="btn primary"
              type="submit"
              disabled={
                !title.trim() || !(Number(target.replace(/,/g, "")) > 0)
              }
            >
              Add goal
            </button>
          </form>
        ) : (
          <p className="note">
            That’s {MAX_GOALS} goals. Delete one to add another.
          </p>
        )}
      </section>
    </div>
  );
}
