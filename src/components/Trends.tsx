import { useState } from 'react';
import { BarChart } from '../Charts';
import type { Bar } from '../Charts';
import { sleepEnergyInsight, trendPeriods } from '../trends';
import type { TrendSpan } from '../trends';
import { useStore } from '../store';
import { fmtShort, todayKey } from '../utils';

/** Energy, sleep and training sessions over the last eight weeks, or six four-week blocks. */
export function Trends() {
  const { data } = useStore();
  const today = todayKey();
  const [span, setSpan] = useState<TrendSpan>('week');
  const periods = trendPeriods(data, today, span, span === 'week' ? 8 : 6);
  const unit = span === 'week' ? 'week' : 'four weeks';
  const perDays = span === 'week' ? 7 : 28;
  const insight = sleepEnergyInsight(data, today);
  const any = periods.some((p) => p.energy != null || p.sleep != null || p.sessions > 0);

  const bars = (value: (p: (typeof periods)[number]) => number | null, detail: (p: (typeof periods)[number]) => string): Bar[] =>
    periods.map((p) => ({ label: fmtShort(p.from), value: value(p) ?? 0, detail: value(p) == null ? 'Nothing logged' : detail(p) }));

  return (
    <section className="panel" aria-labelledby="trends-title">
      <h2 id="trends-title">Energy, sleep and training</h2>
      <div className="segment small" role="radiogroup" aria-label="Period">
        {(['week', 'month'] as TrendSpan[]).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={span === s} onClick={() => setSpan(s)}>
            {s === 'week' ? 'Weekly' : 'Four-week'}
          </button>
        ))}
      </div>
      {!any ? (
        <p className="empty">Log energy, sleep or a session and the pattern starts to show here.</p>
      ) : (
        <>
          <div className="trend-grid">
            <div>
              <h3>Energy (average of 5)</h3>
              <BarChart bars={bars((p) => p.energy, (p) => `${p.energyDays} of ${perDays} days logged`)} color="var(--plate-yellow)" unit="of 5" height={160} label={`Average energy per ${unit}, from 1 to 5. Details are in the table below.`} />
            </div>
            <div>
              <h3>Sleep (hours a night)</h3>
              <BarChart bars={bars((p) => p.sleep, (p) => `${p.sleepDays} nights logged`)} color="var(--plate-blue)" unit="hours" height={160} label={`Average hours slept per ${unit}. Details are in the table below.`} />
            </div>
            <div>
              <h3>Training sessions</h3>
              <BarChart bars={bars((p) => p.sessions, () => 'Finished sessions')} color="var(--plate-red)" unit="sessions" height={160} label={`Finished training sessions per ${unit}. Details are in the table below.`} />
            </div>
          </div>
          {insight && <p className="note insight">{insight.text}</p>}
          <details className="trend-table">
            <summary>Show the numbers</summary>
            <table className="table">
              <caption className="sr-only">Energy, sleep and sessions per {unit}</caption>
              <thead>
                <tr>
                  <th scope="col">{span === 'week' ? 'Week of' : 'Four weeks from'}</th>
                  <th scope="col">Energy</th>
                  <th scope="col">Sleep</th>
                  <th scope="col">Sessions</th>
                </tr>
              </thead>
              <tbody>
                {[...periods].reverse().map((p) => (
                  <tr key={p.from}>
                    <th scope="row">{fmtShort(p.from)}</th>
                    <td>{p.energy ?? 'none'}</td>
                    <td>{p.sleep != null ? `${p.sleep} h` : 'none'}</td>
                    <td>{p.sessions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
