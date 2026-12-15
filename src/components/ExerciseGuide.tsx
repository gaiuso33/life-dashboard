import { useState } from 'react';
import { guideOrGeneric, isHold, motionFor, posePath } from '../exerciseGuides';
import type { Guide, Motion, Pose } from '../exerciseGuides';

const reduced = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

const EQ_R = { bar: 4.5, db: 3 } as const;

function Scene({ motion, pose }: { motion: Motion; pose: Pose }) {
  const { lines = [], eq, both } = motion.scene;
  return (
    <>
      <line x1="4" y1="91" x2="96" y2="91" className="fig-floor" />
      {lines.map((l, i) => (
        <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} className="fig-prop" />
      ))}
      <path d={posePath(pose)} className="fig-body" />
      <circle cx={pose.head[0]} cy={pose.head[1]} r="5.5" className="fig-head" />
      {eq && <circle cx={pose.hand[0]} cy={pose.hand[1]} r={EQ_R[eq]} className="fig-eq" />}
      {eq && both && <circle cx={pose.hand2[0]} cy={pose.hand2[1]} r={EQ_R[eq]} className="fig-eq" />}
    </>
  );
}

/** One looping figure: SMIL animates the path and the head between the start and end positions. */
function Moving({ motion, label }: { motion: Motion; label: string }) {
  const { a, b } = motion;
  const { lines = [], eq, both } = motion.scene;
  const timing = { dur: '2.8s', repeatCount: 'indefinite', calcMode: 'spline', keyTimes: '0;0.4;0.5;0.9;1', keySplines: '.4 0 .2 1;0 0 1 1;.4 0 .2 1;0 0 1 1' } as const;
  const two = (x: string, y: string) => `${x};${y};${y};${x};${x}`;
  const pair = (from: [number, number], to: [number, number]) => ({ cx: two(String(from[0]), String(to[0])), cy: two(String(from[1]), String(to[1])) });
  const head = pair(a.head, b.head);
  const hand = pair(a.hand, b.hand);
  const hand2 = pair(a.hand2, b.hand2);
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={label} className="fig">
      <line x1="4" y1="91" x2="96" y2="91" className="fig-floor" />
      {lines.map((l, i) => (
        <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} className="fig-prop" />
      ))}
      <path d={posePath(a)} className="fig-body">
        <animate attributeName="d" values={`${posePath(a)};${posePath(b)};${posePath(b)};${posePath(a)};${posePath(a)}`} {...timing} />
      </path>
      <circle r="5.5" cx={a.head[0]} cy={a.head[1]} className="fig-head">
        <animate attributeName="cx" values={head.cx} {...timing} />
        <animate attributeName="cy" values={head.cy} {...timing} />
      </circle>
      {eq && (
        <circle r={EQ_R[eq]} cx={a.hand[0]} cy={a.hand[1]} className="fig-eq">
          <animate attributeName="cx" values={hand.cx} {...timing} />
          <animate attributeName="cy" values={hand.cy} {...timing} />
        </circle>
      )}
      {eq && both && (
        <circle r={EQ_R[eq]} cx={a.hand2[0]} cy={a.hand2[1]} className="fig-eq">
          <animate attributeName="cx" values={hand2.cx} {...timing} />
          <animate attributeName="cy" values={hand2.cy} {...timing} />
        </circle>
      )}
    </svg>
  );
}

function Still({ motion, pose, label }: { motion: Motion; pose: Pose; label: string }) {
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={label} className="fig">
      <Scene motion={motion} pose={pose} />
    </svg>
  );
}

function Figure({ guide }: { guide: Guide }) {
  const [playing, setPlaying] = useState(() => !reduced());
  if (!guide.motion) return null;
  const motion = motionFor(guide.motion);
  const hold = isHold(motion);
  return (
    <div className="fig-box">
      {hold ? (
        <figure>
          <Still motion={motion} pose={motion.a} label={`${guide.title}: the position to hold`} />
          <figcaption>Hold this position</figcaption>
        </figure>
      ) : playing ? (
        <Moving motion={motion} label={`Animation of ${guide.title}, moving between the start and the end position`} />
      ) : (
        <div className="fig-pair">
          <figure>
            <Still motion={motion} pose={motion.a} label={`${guide.title}: start position`} />
            <figcaption>Start</figcaption>
          </figure>
          <figure>
            <Still motion={motion} pose={motion.b} label={`${guide.title}: end position`} />
            <figcaption>End</figcaption>
          </figure>
        </div>
      )}
      {!hold && (
        <button className="btn ghost" aria-pressed={!playing} onClick={() => setPlaying((v) => !v)}>
          {playing ? 'Pause animation' : 'Play animation'}
        </button>
      )}
    </div>
  );
}

/** The how-to for one exercise, or nothing when there is no guide for it. */
export function ExerciseGuide({ name, onClose }: { name: string; onClose: () => void }) {
  const guide = guideOrGeneric(name);
  const generic = guide.id === 'generic';
  return (
    <section className="guide-panel" aria-label={`How to do ${guide.title}`}>
      <div className="guide-head">
        <h4>How to do it</h4>
        <button className="btn ghost" onClick={onClose}>
          Close guide
        </button>
      </div>
      {generic ? <p className="note first">There is no specific guide for this exercise yet, so this is general advice.</p> : <p className="note first">Works: {guide.muscles}.</p>}
      <Figure guide={guide} />
      <h5>Steps</h5>
      <ol>
        {guide.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h5>Tips</h5>
      <ul>
        {guide.cues.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h5>Avoid</h5>
      <ul>
        {guide.avoid.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p className="note">General fitness guidance, not medical advice. Start light, and stop if something hurts.</p>
    </section>
  );
}
