import { GettingStarted } from './GettingStarted';
import { ITEMS, dayScore, dayStatus, dayStreak, nextSession, plannedFor, sessionProgress, sessionsInWeek, weekStreak } from '../derive';
import type { ItemKey } from '../derive';
import type { Tab, TrainView } from '../nav';
import { dayDef } from '../program';
import { useStore } from '../store';
import type { DayLog } from '../types';
import { WEEKDAYS } from '../dates';
import { commitsOn } from '../career';
import { CATALOG, localizedBadge } from '../badges';
import {txnsOn} from '../money';
import { periodsFor } from '../rewards';
import { dailyNudges, fmtStudy } from '../coach';
import { PROTEIN_GRAMS, WATER_TARGET, proteinTarget } from '../food';
import { activeHabits } from '../habits';
import { addDays, fmtLong, fmtShort, mondayOf, todayKey, weekdayName } from '../utils';
import { fmtMoney } from '../units';

const colorOf = (k: ItemKey) => ITEMS.find((i) => i.key === k)!.color;

/** One-tap hours-slept choices. The ends are open: 5 means five or less, 9 means nine or more. */
const SLEEP_CHOICES = [
  { hours: 5, label: '≤5' },
  { hours: 6, label: '6' },
  { hours: 7, label: '7' },
  { hours: 8, label: '8' },
  { hours: 9, label: '9+' },
];

function Row({ k, title, detail, done, next, children }: { k: ItemKey; title: string; detail: string; done: boolean; next?: boolean; children: React.ReactNode }) {
  return (
    <li className={`row${done ? ' is-done' : ''}${next ? ' is-next' : ''}`}>
      <span className="chip" style={{ background: colorOf(k) }} aria-hidden="true" />
      <div className="row-text">
        {next && <span className="next-label">Next up</span>}
        <b>{title}</b>
        <span>{detail}</span>
      </div>
      <div className="row-action">{children}</div>
    </li>
  );
}

export function Today({ go, onSync }: { go: (t: Tab, v?: TrainView) => void; onSync: () => void }) {
  const { data, dispatch } = useStore();
  const today = todayKey();
  const log = data.days[today] ?? {};
  const myHabits = activeHabits(data.habits);
  const status = dayStatus(data, today);
  const score = dayScore(data, today);
  const planned = plannedFor(today);
  const upcoming = nextSession(addDays(today, 1));
  const session = planned ? data.sessions[`${today}|${planned}`] : undefined;
  const prog = planned ? sessionProgress(session, planned) : null;
  const monday = mondayOf(today);
  const sessionsThisWeek = sessionsInWeek(data, monday);
  const patch = (p: Partial<DayLog>) => dispatch({ t: 'day', date: today, patch: p });

  const spentToday = txnsOn(data, today).filter((t) => t.kind === 'expense');
  const spentTotal = spentToday.reduce((n, t) => n + t.amount, 0);
  const wk = periodsFor(data, 'week', today);
  const latestBadge = Object.entries(data.rewards.badges).sort((a, b) => b[1].localeCompare(a[1]))[0];
  const latestDef = latestBadge ? (() => { const b = CATALOG.find((x) => x.id === latestBadge[0]); return b ? localizedBadge(b) : undefined; })() : undefined;
  const commitsToday = commitsOn(data.career, today);
  const streak = dayStreak(data, today);
  const wStreak = weekStreak(data, today);
  const extras = dailyNudges(data, today).filter((n) => n.kind === 'extra').slice(0, 2);
  // The first plate still to load is called out, so the screen answers "what now?" at a glance.
  const nextKey = ITEMS.find((i) => !status[i.key])?.key;

  return (
    <div className="page">
      <header className="page-head">
        <h1>{fmtLong(today)}</h1>
        <div className="plate-bar" role="img" aria-label={`${score} of 4 plates loaded`}>
          {ITEMS.map((it) => (
            <span key={it.key} className={status[it.key] ? 'on' : ''} style={{ ['--c' as string]: it.color }} />
          ))}
        </div>
        <p className="sub">{score === 4 ? 'All four plates are on the bar.' : `${score} of 4 plates loaded. Three or more counts as a strong day.`}</p>
      </header>

      <GettingStarted go={go} onSync={onSync} />

      <section className="panel streaks">
        <dl className="stats compact">
          <div>
            <dt>Strong-day streak</dt>
            <dd>
              {streak}
              <small>{streak === 1 ? 'day' : 'days'}</small>
            </dd>
          </div>
          <div>
            <dt>Full training weeks in a row</dt>
            <dd>
              {wStreak}
              <small>{wStreak === 1 ? 'week' : 'weeks'}</small>
            </dd>
          </div>
          <div>
            <dt>Sessions this week</dt>
            <dd>
              {sessionsThisWeek}
              <small>of 3</small>
            </dd>
          </div>
        </dl>
      </section>

      <div className="cols">
        <section className="panel">
          <h2>Today’s plates</h2>
          <ul className="rows today-rows">
            {planned ? (
              <Row
                k="training"
                title={`${dayDef(planned).title} session`}
                detail={session?.finished ? 'Finished' : `${prog!.done} of ${prog!.total} sets logged`}
                done={status.training}
                next={nextKey === 'training'}
              >
                <button className="btn" onClick={() => go('train', planned)}>
                  {session?.finished ? 'Review' : 'Open session'}
                </button>
              </Row>
            ) : (
              <Row
                k="training"
                title="Rest day mobility"
                detail={`About 12 minutes. Next session: ${dayDef(upcoming.day).title} on ${weekdayName(upcoming.date)}.`}
                done={!!log.mobility}
                next={nextKey === 'training'}
              >
                <button className="btn ghost" onClick={() => go('train', 'mobility')}>
                  See routine
                </button>
                <button className="btn" aria-pressed={!!log.mobility} onClick={() => patch({ mobility: !log.mobility })}>
                  {log.mobility ? 'Done' : 'Mark done'}
                </button>
              </Row>
            )}
            <Row
              k="code"
              title="Build a project"
              detail={commitsToday > 0 ? `${commitsToday} ${commitsToday === 1 ? 'commit' : 'commits'} from GitHub today.` : 'Commit, ship or study something for your portfolio.'}
              done={status.code}
              next={nextKey === 'code'}
            >
              {commitsToday === 0 && (
                <button className="btn" aria-pressed={!!log.code} onClick={() => patch({ code: !log.code })}>
                  {log.code ? 'Done' : 'Mark done'}
                </button>
              )}
              <button className="btn ghost" onClick={() => go('career')}>
                Career
              </button>
            </Row>
            <Row
              k="money"
              title="Log today’s spending"
              detail={spentToday.length ? `${fmtMoney(spentTotal)} across ${spentToday.length} ${spentToday.length === 1 ? 'entry' : 'entries'}.` : log.money ? 'Marked as no spending today.' : 'Even a rough total counts.'}
              done={status.money}
              next={nextKey === 'money'}
            >
              {!spentToday.length && (
                <button className="btn ghost" aria-pressed={!!log.money} onClick={() => patch({ money: !log.money })}>
                  {log.money ? 'Undo' : 'Spent nothing'}
                </button>
              )}
              <button className="btn" onClick={() => go('money')}>
                {spentToday.length ? 'Add more' : 'Log spending'}
              </button>
            </Row>
            <Row k="checkin" title="Energy check-in" detail={log.energy != null ? `You logged ${log.energy} of 5.` : 'How do you feel today? 1 is drained, 5 is great.'} done={log.energy != null} next={nextKey === 'checkin'}>
              <div className="scale" role="group" aria-label="Energy, 1 to 5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} aria-pressed={log.energy === n} onClick={() => patch({ energy: log.energy === n ? undefined : n })}>
                    {n}
                  </button>
                ))}
              </div>
              <div className="sleep-row">
                <span id="sleep-label">Slept</span>
                <div className="scale" role="group" aria-labelledby="sleep-label">
                  {SLEEP_CHOICES.map((c) => (
                    <button key={c.hours} aria-pressed={log.sleep === c.hours} aria-label={`${c.hours} hours`} onClick={() => patch({ sleep: log.sleep === c.hours ? undefined : c.hours })}>
                      {c.label}
                    </button>
                  ))}
                </div>
                {log.sleep != null && (
                  <>
                    <span id="rested-label">Rested</span>
                    <div className="scale" role="group" aria-labelledby="rested-label">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} aria-pressed={log.rested === n} aria-label={`Rested ${n} of 5`} onClick={() => patch({ rested: log.rested === n ? undefined : n })}>
                          {n}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <div className="sleep-row">
                <span id="water-label">
                  Water: {log.water ?? 0} of {WATER_TARGET} glasses
                </span>
                <div className="scale" role="group" aria-labelledby="water-label">
                  <button aria-label="Add a glass of water" onClick={() => patch({ water: Math.min(30, (log.water ?? 0) + 1) })}>
                    +1 glass
                  </button>
                  {!!log.water && (
                    <button aria-label="Remove a glass of water" onClick={() => patch({ water: log.water! > 1 ? log.water! - 1 : undefined })}>
                      −1
                    </button>
                  )}
                </div>
              </div>
              <div className="sleep-row">
                <span id="protein-label">
                  Protein: {log.protein ?? 0} of {proteinTarget(data)} portions
                </span>
                <div className="scale" role="group" aria-labelledby="protein-label">
                  <button aria-label={`Add a protein portion, about ${PROTEIN_GRAMS} grams`} onClick={() => patch({ protein: Math.min(20, (log.protein ?? 0) + 1) })}>
                    +1 portion
                  </button>
                  {!!log.protein && (
                    <button aria-label="Remove a protein portion" onClick={() => patch({ protein: log.protein! > 1 ? log.protein! - 1 : undefined })}>
                      −1
                    </button>
                  )}
                </div>
              </div>
              <div className="sleep-row">
                <span id="study-label">Studied{log.study ? `: ${fmtStudy(log.study)}` : ''}</span>
                <div className="scale" role="group" aria-labelledby="study-label">
                  {[30, 60, 90].map((m) => (
                    <button key={m} aria-label={`Add ${m} minutes of study`} onClick={() => patch({ study: Math.min(720, (log.study ?? 0) + m) })}>
                      +{m}
                    </button>
                  ))}
                  {log.study != null && (
                    <button aria-label="Clear study time" onClick={() => patch({ study: undefined })}>
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </Row>
          </ul>
          {myHabits.length > 0 && (
            <div className="my-habits" role="group" aria-label="Your habits">
              {myHabits.map((h) => (
                <button key={h.id} type="button" className="habit-pill" aria-pressed={(log.habits ?? []).includes(h.id)} onClick={() => dispatch({ t: 'habit-toggle', date: today, id: h.id })}>
                  {h.name}
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="stack">
          {extras.length > 0 && (
            <section className="panel">
              <h2>Coach</h2>
              <ul className="nudges">
                {extras.map((n) => (
                  <li key={n.id}>
                    <span>{n.text}</span>
                  </li>
                ))}
              </ul>
              <button className="btn ghost" onClick={() => go('advisor')}>
                Open advisor
              </button>
            </section>
          )}
          <section className="panel">
            <h2>This week</h2>
            <ol className="week">
              {WEEKDAYS.map((label, i) => {
                const date = addDays(monday, i);
                const st = dayStatus(data, date);
                const future = date > today;
                return (
                  <li key={date} className={`${date === today ? 'is-today' : ''} ${future ? 'is-future' : ''}`} aria-label={`${label}: ${dayScore(data, date)} of 4 plates`}>
                    <span className="wd">{label}</span>
                    <span className="dots">
                      {ITEMS.map((it) => (
                        <i key={it.key} className={st[it.key] ? 'on' : ''} style={{ ['--c' as string]: it.color }} />
                      ))}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="panel">
            <h2>Weekly reward</h2>
            {wk.current.reqs.map((r) => (
              <Meter key={r.label} label={r.label} value={r.value} max={r.target} />
            ))}
            {wk.current.claim ? (
              <p className="ok">Claimed this week: {wk.current.claim.name}.</p>
            ) : wk.current.unlocked ? (
              <p className="ok">Unlocked. Pick this week’s treat.</p>
            ) : (
              <p className="note">Earn a small treat when all three bars fill. A reward only unlocks if that week’s savings transfer is logged.</p>
            )}
            {wk.previous.unlocked && !wk.previous.claim && <p className="ok">Last week’s treat is still waiting.</p>}
            <div className="row-action reward-actions">
              {((wk.current.unlocked && !wk.current.claim) || (wk.previous.unlocked && !wk.previous.claim)) && (
                <button className="btn primary" onClick={() => go('rewards')}>
                  Choose a treat
                </button>
              )}
              <button className="btn ghost" onClick={() => go('rewards')}>
                All rewards and badges
              </button>
            </div>
            {latestDef && latestBadge && (
              <p className="note">
                Latest badge: {latestDef.name}, {fmtShort(latestBadge[1])}.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="meter">
      <div className="meter-top">
        <span>{label}</span>
        <b>
          {value} of {max}
        </b>
      </div>
      <div className="meter-bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
