/**
 * Short how-to guides for the exercises in the built-in programs, matched by exercise name so they also work for
 * edited programs and plans the coach writes. Each guide can come with a two-position stick figure (start and end)
 * that the Guide panel animates. General fitness guidance, not medical advice.
 */

type Pt = [number, number];
export interface Pose {
  head: Pt;
  neck: Pt;
  hip: Pt;
  elbow: Pt;
  hand: Pt;
  knee: Pt;
  foot: Pt;
  elbow2: Pt;
  hand2: Pt;
  knee2: Pt;
  foot2: Pt;
}
export interface Scene {
  /** Fixed lines to draw: a bench, a bar, a seat. [x1, y1, x2, y2]. */
  lines?: number[][];
  /** What is held: a barbell plate-end or a dumbbell at the hand (both hands when `both`). */
  eq?: 'bar' | 'db';
  both?: boolean;
}
export interface Motion {
  a: Pose;
  b: Pose;
  scene: Scene;
}

const P = (head: Pt, neck: Pt, hip: Pt, elbow: Pt, hand: Pt, knee: Pt, foot: Pt, o: Partial<Pose> = {}): Pose => ({
  head, neck, hip, elbow, hand, knee, foot,
  elbow2: o.elbow2 ?? elbow, hand2: o.hand2 ?? hand, knee2: o.knee2 ?? knee, foot2: o.foot2 ?? foot,
});

/** The path of a figure: spine, both arms, both legs. Every pose has the same shape, so two can be animated into each other. */
export const posePath = (p: Pose): string => {
  const s = (pt: Pt) => `${pt[0]} ${pt[1]}`;
  return `M${s(p.neck)} L${s(p.hip)} M${s(p.neck)} L${s(p.elbow)} L${s(p.hand)} M${s(p.neck)} L${s(p.elbow2)} L${s(p.hand2)} M${s(p.hip)} L${s(p.knee)} L${s(p.foot)} M${s(p.hip)} L${s(p.knee2)} L${s(p.foot2)}`;
};

export type MotionKey =
  | 'squat' | 'goblet' | 'backsquat' | 'squathold' | 'lunge' | 'bulgarian' | 'hinge' | 'hingebar' | 'bridge'
  | 'bench' | 'floorpress' | 'incline' | 'pushup' | 'pike' | 'dips' | 'ohp' | 'dbohp' | 'row' | 'invrow' | 'pullup'
  | 'dbrow' | 'hingefree' | 'curl' | 'curlbar' | 'triext' | 'lateral' | 'reardelt' | 'calf' | 'plank' | 'deadbug' | 'hollow' | 'superman';

const BODY = { head: [46, 14] as Pt, neck: [46, 24] as Pt, hip: [46, 50] as Pt, knee: [47, 70] as Pt, foot: [48, 90] as Pt };
const stand = (hand: Pt, elbow: Pt, o: Partial<Pose> = {}) => P(BODY.head, BODY.neck, BODY.hip, elbow, hand, BODY.knee, BODY.foot, o);

const BASE: Record<Exclude<MotionKey, 'dbrow' | 'hingefree'>, Motion> = {
  squat: {
    a: stand([62, 30], [53, 30]),
    b: P([55, 30], [52, 40], [36, 66], [60, 42], [68, 40], [60, 68], [50, 90]),
    scene: {},
  },
  goblet: {
    a: stand([51, 31], [47, 40]),
    b: P([55, 30], [52, 40], [36, 66], [52, 55], [56, 48], [60, 68], [50, 90]),
    scene: { eq: 'db' },
  },
  backsquat: {
    a: stand([48, 24], [42, 32]),
    b: P([55, 30], [52, 40], [36, 66], [46, 48], [54, 42], [60, 68], [50, 90]),
    scene: { eq: 'bar' },
  },
  squathold: {
    a: P([55, 30], [52, 40], [36, 66], [60, 42], [68, 40], [60, 68], [50, 90]),
    b: P([55, 30], [52, 40], [36, 66], [58, 50], [58, 58], [60, 68], [50, 90]),
    scene: {},
  },
  lunge: {
    a: stand([46, 52], [46, 38]),
    b: P([46, 32], [46, 42], [46, 64], [47, 54], [47, 66], [62, 66], [62, 90], { knee2: [38, 84], foot2: [26, 88] }),
    scene: { eq: 'db' },
  },
  bulgarian: {
    a: P([50, 14], [50, 24], [50, 50], [50, 38], [50, 52], [51, 70], [52, 90], { knee2: [40, 64], foot2: [30, 72] }),
    b: P([48, 32], [48, 42], [48, 66], [48, 54], [48, 66], [62, 68], [56, 90], { knee2: [38, 78], foot2: [30, 72] }),
    scene: { lines: [[20, 74, 34, 74]], eq: 'db' },
  },
  hinge: {
    a: stand([47, 52], [46, 38]),
    b: P([70, 42], [62, 44], [34, 52], [62, 58], [62, 72], [42, 70], [46, 90]),
    scene: { eq: 'db' },
  },
  hingebar: {
    a: stand([47, 52], [46, 38]),
    b: P([70, 42], [62, 44], [34, 52], [62, 58], [62, 72], [42, 70], [46, 90]),
    scene: { eq: 'bar' },
  },
  bridge: {
    a: P([16, 84], [24, 84], [44, 84], [34, 86], [44, 86], [60, 64], [66, 90]),
    b: P([16, 84], [24, 84], [48, 66], [34, 86], [44, 86], [64, 62], [66, 90]),
    scene: {},
  },
  bench: {
    a: P([20, 70], [28, 70], [52, 70], [28, 52], [28, 34], [66, 66], [68, 90]),
    b: P([20, 70], [28, 70], [52, 70], [38, 66], [28, 58], [66, 66], [68, 90]),
    scene: { lines: [[20, 80, 76, 80]], eq: 'bar' },
  },
  floorpress: {
    a: P([20, 84], [28, 84], [52, 84], [28, 66], [28, 48], [62, 64], [66, 90]),
    b: P([20, 84], [28, 84], [52, 84], [40, 84], [38, 66], [62, 64], [66, 90]),
    scene: { eq: 'db' },
  },
  incline: {
    a: P([28, 50], [34, 56], [52, 76], [36, 42], [36, 28], [66, 70], [68, 90]),
    b: P([28, 50], [34, 56], [52, 76], [46, 54], [38, 46], [66, 70], [68, 90]),
    scene: { lines: [[24, 58, 56, 82]], eq: 'db' },
  },
  pushup: {
    a: P([18, 56], [26, 60], [52, 73], [26, 74], [26, 88], [65, 79], [78, 86]),
    b: P([20, 76], [28, 80], [54, 83], [38, 82], [28, 88], [66, 85], [78, 88]),
    scene: {},
  },
  pike: {
    a: P([32, 66], [34, 56], [52, 40], [32, 72], [30, 88], [61, 64], [70, 88]),
    b: P([30, 76], [34, 70], [52, 40], [38, 84], [30, 88], [61, 64], [70, 88]),
    scene: {},
  },
  dips: {
    a: P([44, 34], [42, 44], [46, 72], [38, 56], [34, 66], [62, 78], [78, 88]),
    b: P([44, 50], [42, 60], [46, 84], [32, 60], [34, 66], [62, 85], [78, 88]),
    scene: { lines: [[18, 66, 36, 66]] },
  },
  ohp: {
    a: stand([50, 26], [47, 38]),
    b: stand([44, 2], [44, 12]),
    scene: { eq: 'bar' },
  },
  dbohp: {
    a: P([44, 30], [44, 40], [44, 66], [42, 52], [46, 42], [62, 66], [62, 90]),
    b: P([44, 30], [44, 40], [44, 66], [46, 28], [46, 16], [62, 66], [62, 90]),
    scene: { lines: [[34, 68, 56, 68]], eq: 'db' },
  },
  row: {
    a: P([70, 42], [62, 44], [34, 52], [62, 58], [62, 72], [44, 70], [46, 90]),
    b: P([70, 42], [62, 44], [34, 52], [48, 50], [56, 58], [44, 70], [46, 90]),
    scene: { eq: 'bar' },
  },
  invrow: {
    a: P([26, 72], [32, 76], [57, 82], [31, 68], [30, 60], [70, 85], [82, 88]),
    b: P([26, 62], [32, 66], [57, 76], [38, 68], [30, 60], [70, 80], [82, 88]),
    scene: { lines: [[24, 60, 38, 60]] },
  },
  pullup: {
    a: P([46, 24], [46, 34], [46, 60], [46, 22], [46, 10], [48, 76], [46, 90]),
    b: P([46, 4], [46, 16], [46, 44], [38, 28], [46, 10], [47, 60], [46, 78]),
    scene: { lines: [[30, 10, 62, 10]] },
  },
  curl: {
    a: stand([48, 52], [47, 38]),
    b: stand([54, 24], [48, 38]),
    scene: { eq: 'db' },
  },
  curlbar: {
    a: stand([48, 52], [47, 38]),
    b: stand([54, 24], [48, 38]),
    scene: { eq: 'bar' },
  },
  triext: {
    a: stand([48, 4], [47, 13]),
    b: stand([36, 20], [48, 10]),
    scene: { eq: 'db' },
  },
  lateral: {
    a: P([50, 14], [50, 24], [50, 50], [44, 38], [43, 52], [46, 70], [44, 90], { elbow2: [56, 38], hand2: [57, 52], knee2: [54, 70], foot2: [56, 90] }),
    b: P([50, 14], [50, 24], [50, 50], [37, 25], [24, 26], [46, 70], [44, 90], { elbow2: [63, 25], hand2: [76, 26], knee2: [54, 70], foot2: [56, 90] }),
    scene: { eq: 'db', both: true },
  },
  reardelt: {
    a: P([50, 30], [50, 40], [50, 58], [47, 58], [48, 72], [46, 74], [44, 90], { elbow2: [53, 58], hand2: [52, 72], knee2: [54, 74], foot2: [56, 90] }),
    b: P([50, 30], [50, 40], [50, 58], [37, 44], [24, 46], [46, 74], [44, 90], { elbow2: [63, 44], hand2: [76, 46], knee2: [54, 74], foot2: [56, 90] }),
    scene: { eq: 'db', both: true },
  },
  calf: {
    a: stand([46, 54], [46, 40]),
    b: P([46, 8], [46, 18], [46, 44], [46, 34], [46, 48], [47, 64], [50, 84]),
    scene: {},
  },
  plank: {
    a: P([18, 60], [26, 64], [52, 74], [26, 86], [38, 88], [65, 80], [78, 86]),
    b: P([18, 60], [26, 64], [52, 74], [26, 86], [38, 88], [65, 80], [78, 86]),
    scene: {},
  },
  deadbug: {
    a: P([16, 84], [24, 84], [48, 84], [24, 68], [24, 52], [48, 62], [70, 62]),
    b: P([16, 84], [24, 84], [48, 84], [24, 68], [24, 52], [62, 82], [78, 84], { elbow2: [14, 86], hand2: [4, 86], knee2: [48, 62], foot2: [70, 62] }),
    scene: {},
  },
  hollow: {
    a: P([22, 74], [28, 78], [46, 86], [20, 70], [12, 66], [64, 80], [82, 74]),
    b: P([22, 74], [28, 78], [46, 86], [20, 70], [12, 66], [64, 80], [82, 74]),
    scene: {},
  },
  superman: {
    a: P([14, 84], [24, 86], [50, 86], [14, 87], [4, 87], [66, 86], [82, 86]),
    b: P([12, 78], [24, 82], [50, 86], [14, 78], [4, 74], [66, 80], [82, 74]),
    scene: {},
  },
};

const MOTIONS: Record<MotionKey, Motion> = { ...BASE, dbrow: { ...BASE.row, scene: { eq: 'db' } }, hingefree: { ...BASE.hinge, scene: {} } };

export const motionFor = (key: MotionKey): Motion => MOTIONS[key];
/** True when the start and end positions are the same, so the figure shows a hold, not a movement. */
export const isHold = (m: Motion) => posePath(m.a) === posePath(m.b) && m.a.head.join() === m.b.head.join();

export interface Guide {
  id: string;
  title: string;
  muscles: string;
  steps: string[];
  cues: string[];
  avoid: string[];
  motion?: MotionKey;
}


const g = (id: string, title: string, muscles: string, steps: string[], cues: string[], avoid: string[], motion?: MotionKey): Guide => ({ id, title, muscles, steps, cues, avoid, motion });

export const GUIDES: Guide[] = [
  g('bench', 'Barbell bench press', 'Chest, front shoulders, triceps',
    ['Lie on the bench with eyes under the bar, feet flat on the floor.', 'Grip a little wider than your shoulders and pull the shoulder blades together.', 'Unrack, lower the bar to the middle of your chest with control.', 'Press it back up until your arms are straight.'],
    ['Keep your feet planted and your upper back tight on the bench.', 'Elbows about 45 degrees from your body, not flared out.'],
    ['Bouncing the bar off your chest.', 'Lifting your hips off the bench.'], 'bench'),
  g('floorpress', 'Dumbbell floor press', 'Chest, triceps',
    ['Lie on the floor with knees bent and a dumbbell in each hand over your chest.', 'Lower until your upper arms touch the floor, elbows about 45 degrees from your body.', 'Pause briefly, then press back up until your arms are straight.'],
    ['The floor stops you going too deep, which is kind to the shoulders.', 'Keep your wrists straight over your elbows.'],
    ['Letting the dumbbells drift apart or crash together.', 'Arching your lower back off the floor.'], 'floorpress'),
  g('incline', 'Incline dumbbell press', 'Upper chest, shoulders, triceps',
    ['Set the bench at a low incline (about 30 degrees) and sit back with a dumbbell on each thigh.', 'Kick the weights up to chest height, palms facing forward.', 'Press them up until your arms are straight.', 'Lower slowly until your elbows are just below the bench.'],
    ['Keep your shoulder blades pulled back against the bench.', 'Move both dumbbells at the same speed.'],
    ['Setting the bench too steep, which turns it into a shoulder press.', 'Dropping the weights down fast.'], 'incline'),
  g('pushup', 'Push-ups', 'Chest, shoulders, triceps, core',
    ['Place your hands just wider than your shoulders and make a straight line from head to heels.', 'Lower your chest toward the floor, elbows about 45 degrees from your body.', 'Push the floor away until your arms are straight.'],
    ['Squeeze your glutes and brace your stomach so your hips do not sag.', 'Too hard? Put your hands on a bench or table to make it easier.'],
    ['Sagging hips or a raised bottom.', 'Only moving your head, not your chest.'], 'pushup'),
  g('diamond', 'Diamond push-ups', 'Triceps, inner chest',
    ['Set up like a push-up with your hands close together under your chest, thumbs and index fingers nearly touching.', 'Lower your chest to your hands, keeping your elbows close to your ribs.', 'Press back up to straight arms.'],
    ['Go on your knees or raise your hands on a bench if it is too hard.', 'Keep your body in one straight line.'],
    ['Letting your elbows flare wide.', 'Stopping if your wrists hurt: widen your hands slightly instead.'], 'pushup'),
  g('pike', 'Pike push-ups', 'Shoulders, triceps',
    ['Start in a push-up position, then walk your feet in and lift your hips so your body makes an upside-down V.', 'Bend your elbows and lower the top of your head toward the floor between your hands.', 'Press back up to the V.'],
    ['Keep your legs as straight as you can.', 'Move slowly and keep your neck relaxed.'],
    ['Flaring your elbows wide.', 'Dropping onto your head: lower only as far as you can control.'], 'pike'),
  g('dips', 'Bench dips', 'Triceps, chest, front shoulders',
    ['Sit on the edge of a sturdy bench, place your hands beside your hips, and slide your bottom off the edge.', 'Keep your feet on the floor and bend your elbows straight back to lower your body.', 'Press up until your arms are almost straight.'],
    ['Bend your knees to make it easier, straighten your legs to make it harder.', 'Keep your back close to the bench.'],
    ['Going so low that your shoulders ache.', 'Letting your shoulders hunch up toward your ears.'], 'dips'),
  g('ohp', 'Standing overhead press', 'Shoulders, triceps, upper back',
    ['Hold the bar at shoulder height, hands just outside your shoulders, elbows slightly in front of the bar.', 'Squeeze your glutes and brace your stomach.', 'Press the bar straight up, moving your head back slightly so the bar goes past your face.', 'Finish with the bar over the middle of your feet, then lower it to your shoulders.'],
    ['Keep your ribs down so you do not lean back.', 'Breathe in before the press and out as you finish.'],
    ['Leaning back and turning it into a chest press.', 'Pressing the bar forward in an arc.'], 'ohp'),
  g('dbohp', 'Seated dumbbell shoulder press', 'Shoulders, triceps',
    ['Sit with your back against a bench or chair and a dumbbell at each shoulder, palms forward.', 'Press both dumbbells up until your arms are straight.', 'Lower them slowly back to shoulder height.'],
    ['Keep your lower back against the seat, without a big arch.', 'Press slightly inward so the weights meet above your head.'],
    ['Flaring your elbows far behind your body.', 'Using a weight that makes you arch to finish the rep.'], 'dbohp'),
  g('triext', 'Dumbbell overhead triceps extension', 'Triceps',
    ['Stand or sit and hold one dumbbell with both hands above your head, arms straight.', 'Bend your elbows to lower the weight behind your head.', 'Straighten your arms to bring it back up.'],
    ['Keep your elbows pointing forward and close to your head.', 'Brace your stomach so your lower back stays still.'],
    ['Letting your elbows flare out.', 'Using a weight so heavy it pulls your back into an arch.'], 'triext'),
  g('lateral', 'Dumbbell lateral raises', 'Side shoulders',
    ['Stand with a dumbbell in each hand at your sides, elbows slightly bent.', 'Raise your arms out to the sides until your hands reach shoulder height.', 'Lower slowly back down.'],
    ['Lead with your elbows, not your hands.', 'Go light: control matters more than weight.'],
    ['Swinging your body to throw the weights up.', 'Lifting your shoulders toward your ears.'], 'lateral'),
  g('reardelt', 'Rear delt flyes (dumbbells)', 'Back shoulders, upper back',
    ['Hinge forward at your hips with a flat back, a light dumbbell in each hand hanging under your chest.', 'With a slight bend in your elbows, raise your arms out to the sides.', 'Squeeze your shoulder blades together at the top, then lower slowly.'],
    ['Keep your neck long and look at the floor.', 'Use a light weight and slow reps.'],
    ['Rounding your back.', 'Using momentum from your hips.'], 'reardelt'),
  g('row', 'Bent-over barbell row', 'Back, rear shoulders, biceps',
    ['Stand with the bar over your mid-foot, hinge forward until your torso is near parallel with the floor, and take an overhand grip.', 'Brace your stomach and keep your back flat.', 'Pull the bar to your lower ribs, leading with your elbows.', 'Lower it slowly until your arms are straight.'],
    ['Keep your knees soft and your head in line with your spine.', 'Squeeze your shoulder blades at the top.'],
    ['Rounding your lower back.', 'Standing up with each rep to heave the weight.'], 'row'),
  g('dbrow', 'One-arm dumbbell row', 'Back, rear shoulders, biceps',
    ['Place one hand and the same-side knee on a bench, with your back flat.', 'Hold a dumbbell in your free hand, arm straight under your shoulder.', 'Pull the dumbbell toward your hip, keeping your elbow close.', 'Lower it with control, then switch sides.'],
    ['Keep your shoulders level and your back flat.', 'Think of pulling your elbow to the ceiling.'],
    ['Twisting your body to swing the weight.', 'Shrugging toward your ear.'], 'dbrow'),
  g('invrow', 'Inverted rows', 'Back, rear shoulders, biceps',
    ['Lie under a sturdy table or low bar and take hold of the edge with both hands.', 'Keep your body straight from head to heels, heels on the floor.', 'Pull your chest up to the edge.', 'Lower yourself slowly until your arms are straight.'],
    ['Bend your knees to make it easier.', 'Check the table is stable and will not tip.'],
    ['Sagging at the hips.', 'Pulling with your neck and not your back.'], 'invrow'),
  g('pullup', 'Pull-ups or chin-ups', 'Back, biceps',
    ['Hang from the bar, hands about shoulder width (palms away for pull-ups, toward you for chin-ups).', 'Pull your shoulder blades down, then pull your chest up toward the bar.', 'Get your chin over the bar, then lower slowly to a full hang.'],
    ['Cannot do one yet? Use a band, or lower yourself slowly from the top.', 'Keep your legs still and your stomach tight.'],
    ['Swinging or kicking to get up.', 'Stopping short of a full hang at the bottom.'], 'pullup'),
  g('curl-bar', 'Barbell curls', 'Biceps',
    ['Stand holding the bar with an underhand grip, hands shoulder width, arms straight.', 'Curl the bar up toward your shoulders, keeping your elbows by your sides.', 'Lower it slowly all the way down.'],
    ['Keep your upper body still.', 'Squeeze at the top for a second.'],
    ['Swinging your back to lift the bar.', 'Letting your elbows drift forward.'], 'curlbar'),
  g('curl', 'Dumbbell curls', 'Biceps',
    ['Stand with a dumbbell in each hand, arms at your sides.', 'Curl one or both dumbbells up toward your shoulders, elbows staying by your sides.', 'Lower slowly to straight arms.'],
    ['Hammer curls: keep your palms facing each other the whole way.', 'Keep your upper body still.'],
    ['Swinging your body.', 'Dropping the weights quickly on the way down.'], 'curl'),
  g('squat-bar', 'Barbell back squat', 'Thighs, glutes, lower back',
    ['Set the bar on your upper back, grip it just outside your shoulders, and step back with feet shoulder width apart, toes slightly out.', 'Breathe in, brace your stomach, and sit down and back while your knees track over your toes.', 'Go down until your thighs are about parallel, if your mobility allows.', 'Drive up through your whole foot, keeping your chest up.'],
    ['Keep your heels on the floor and your back flat.', 'Use safety bars or a spotter with heavy weight.'],
    ['Knees caving inward.', 'Rounding your lower back at the bottom.'], 'backsquat'),
  g('goblet', 'Goblet squat', 'Thighs, glutes, core',
    ['Hold one dumbbell upright against your chest with both hands.', 'Stand with feet slightly wider than your shoulders, toes a little out.', 'Sit straight down between your knees, elbows inside your knees.', 'Stand back up by pushing through your feet.'],
    ['Keep your chest tall.', 'Good for learning the squat pattern.'],
    ['Letting your heels lift.', 'Letting your knees collapse inward.'], 'goblet'),
  g('squat', 'Bodyweight squats', 'Thighs, glutes',
    ['Stand with feet shoulder width apart, toes slightly out, arms in front for balance.', 'Push your hips back and bend your knees to sit down.', 'Go as low as you can with a flat back and heels on the floor.', 'Stand up by pushing through your whole foot.'],
    ['Keep your knees in line with your toes.', 'Breathe in on the way down, out on the way up.'],
    ['Heels coming off the floor.', 'Knees caving in.'], 'squat'),
  g('squathold', 'Deep bodyweight squat hold', 'Hips, ankles, thighs',
    ['Stand with feet a little wider than your shoulders, toes out.', 'Sink into a deep squat, holding onto a door frame or post if you need to.', 'Hold, press your elbows gently against your knees, and breathe slowly.'],
    ['Heels flat if you can; if not, put a small plate or book under them.', 'Rock gently side to side to loosen your hips.'],
    ['Forcing a position that pinches your hips or knees.', 'Holding your breath.'], 'squathold'),
  g('lunge', 'Walking lunges', 'Thighs, glutes',
    ['Stand tall, with or without a dumbbell in each hand.', 'Step forward with one leg and lower until both knees are bent about 90 degrees.', 'Push through your front foot and step the back leg forward into the next lunge.'],
    ['Take a long enough step that your front knee stays over your ankle.', 'Keep your torso upright.'],
    ['Letting your front knee collapse inward.', 'Short, shuffling steps.'], 'lunge'),
  g('bulgarian', 'Bulgarian split squats', 'Thighs, glutes',
    ['Stand a long step in front of a bench with the top of one rear foot resting on it.', 'Lower straight down until your front thigh is about parallel with the floor.', 'Push through your front foot to stand. Finish your reps, then switch legs.'],
    ['Most of your weight stays on the front leg.', 'Hold onto something for balance at first.'],
    ['Standing too close to the bench, so your knee goes far past your toes.', 'Leaning far forward.'], 'bulgarian'),
  g('rdl-bar', 'Romanian deadlift', 'Hamstrings, glutes, lower back',
    ['Stand holding the bar at your thighs, feet hip width apart, knees slightly bent.', 'Push your hips straight back, sliding the bar down your legs.', 'Lower until you feel a stretch in the backs of your thighs, usually just below the knees.', 'Squeeze your glutes to stand back up.'],
    ['Keep the bar close to your legs and your back flat.', 'The knees stay softly bent and do not change.'],
    ['Rounding your back.', 'Squatting down instead of pushing your hips back.'], 'hingebar'),
  g('rdl-db', 'Dumbbell Romanian deadlift', 'Hamstrings, glutes, lower back',
    ['Stand holding a dumbbell in each hand in front of your thighs, knees slightly bent.', 'Push your hips straight back, sliding the dumbbells down your legs.', 'Lower until you feel a stretch in your hamstrings, then drive your hips forward to stand.'],
    ['Keep a flat back and look at the floor a few steps ahead.', 'Keep the weights close to your legs.'],
    ['Rounding your back.', 'Bending your knees more as you go down.'], 'hinge'),
  g('hamhinge', 'Standing hamstring hinge stretch', 'Hamstrings',
    ['Stand with one heel forward on the floor, toes up, the other knee slightly bent.', 'Hinge at your hips with a flat back, pushing your hips back.', 'Hold when you feel a gentle stretch behind your front thigh, breathing slowly.'],
    ['It should be a stretch, never a sharp pain.', 'Hold 20 to 30 seconds each side.'],
    ['Rounding your back to reach further.', 'Bouncing.'], 'hingefree'),
  g('bridge', 'Glute bridges', 'Glutes, hamstrings',
    ['Lie on your back with knees bent and feet flat, hip width apart.', 'Press through your heels and lift your hips until your body makes a straight line from shoulders to knees.', 'Squeeze your glutes at the top, then lower slowly.'],
    ['Tuck your ribs down so you do not arch your lower back.', 'Pause for a second at the top.'],
    ['Pushing up with your lower back.', 'Letting your knees fall in or out.'], 'bridge'),
  g('calf', 'Calf raises', 'Calves',
    ['Stand with the balls of your feet on the floor or a step, holding something for balance.', 'Rise up as high as you can onto your toes.', 'Pause briefly, then lower slowly until your heels are level or just below the step.'],
    ['Single-leg version: hold one foot off the floor and do all reps, then switch.', 'Slow lowering gives the most benefit.'],
    ['Bouncing.', 'Rolling your ankles outward.'], 'calf'),
  g('plank', 'Plank', 'Core, shoulders',
    ['Rest on your forearms with elbows under your shoulders and legs straight behind you.', 'Make a straight line from head to heels, tighten your stomach and glutes.', 'Hold while breathing steadily.'],
    ['Look at the floor just ahead of your hands.', 'Stop the set when your hips start to sag.'],
    ['Letting your hips drop or pike up.', 'Holding your breath.'], 'plank'),
  g('deadbug', 'Dead bugs', 'Core',
    ['Lie on your back with your arms pointing to the ceiling and your knees bent over your hips.', 'Press your lower back gently into the floor.', 'Slowly lower one arm overhead and the opposite leg straight out, without arching your back.', 'Return to the start and switch sides.'],
    ['Move slowly and exhale as you extend.', 'Only go as far as you can keep your lower back down.'],
    ['Arching your back as your leg lowers.', 'Rushing the reps.'], 'deadbug'),
  g('hollow', 'Hollow body hold', 'Core',
    ['Lie on your back and press your lower back into the floor.', 'Lift your shoulders and legs off the floor, arms by your ears.', 'Hold, keeping your lower back pressed down.'],
    ['Too hard? Bend your knees or keep your arms by your sides.', 'The lower your legs, the harder it is.'],
    ['Letting your lower back arch off the floor.', 'Holding your breath.'], 'hollow'),
  g('superman', 'Superman holds', 'Lower back, glutes, upper back',
    ['Lie face down with your arms stretched out in front of you.', 'Lift your arms, chest and legs a few centimetres off the floor.', 'Hold briefly, then lower with control.'],
    ['Look at the floor to keep your neck long.', 'Squeeze your glutes as you lift.'],
    ['Lifting too high and straining your lower back.', 'Jerking your head up.'], 'superman'),
  g('catcow', 'Cat-cow', 'Spine, mid and lower back',
    ['Start on hands and knees, hands under shoulders and knees under hips.', 'Breathe in as you drop your belly and lift your chest and tailbone (cow).', 'Breathe out as you round your back toward the ceiling and tuck your chin (cat).'],
    ['Move slowly with your breath.', 'Keep it gentle and comfortable.'],
    ['Forcing the end of the range.', 'Rushing.'], undefined),
  g('wgs', 'World’s greatest stretch', 'Hips, hamstrings, upper back',
    ['Step into a long lunge with your hands on the floor inside your front foot.', 'Lower the inside elbow toward the floor if you can.', 'Rotate your chest and lift the inside arm toward the ceiling.', 'Return and switch sides.'],
    ['Keep your back leg long.', 'Breathe out as you rotate.'],
    ['Letting your front knee collapse in.', 'Forcing it past a comfortable range.'], undefined),
  g('ninety', '90/90 hip switches', 'Hips',
    ['Sit on the floor with both knees bent at 90 degrees and let them fall to one side.', 'Sit tall, then switch the knees to the other side, using your hands for support.', 'Continue slowly from side to side.'],
    ['Stay tall through your spine.', 'Use your hands for balance.'],
    ['Forcing your knees to the floor.', 'Leaning back on your hands to avoid the stretch.'], undefined),
  g('openbook', 'Thoracic open book', 'Mid back, chest',
    ['Lie on your side with knees bent and stacked, arms straight out in front.', 'Open the top arm like a book, rotating your chest toward the ceiling.', 'Follow your hand with your eyes, then bring it back.'],
    ['Keep your knees together and on the floor.', 'Breathe out as you rotate.'],
    ['Letting your knees lift.', 'Forcing the rotation.'], undefined),
  g('dislocate', 'Towel shoulder dislocates', 'Shoulders, chest',
    ['Hold a towel or band wide in front of your thighs with straight arms.', 'Raise your arms overhead and then back behind you in a smooth arc.', 'Reverse the path to return.'],
    ['Use a wider grip if it feels tight and slowly narrow it.', 'Keep your arms straight and your ribs down.'],
    ['Forcing it with a narrow grip.', 'Arching your lower back.'], undefined),
  g('hipflexor', 'Half-kneeling hip flexor stretch', 'Front of the hips',
    ['Kneel on one knee (use a pad) with the other foot forward.', 'Tighten your glute on the kneeling side and tuck your pelvis under.', 'Shift forward gently until you feel a stretch at the front of the hip, then hold and breathe.'],
    ['Stand tall; do not arch your lower back.', 'Hold 20 to 30 seconds each side.'],
    ['Arching your back to go further.', 'Bouncing.'], undefined),
];

/** Rules that connect an exercise name to a guide, most specific first. */
const RULES: [RegExp, string][] = [
  [/bench dip|dips?\b/, 'dips'],
  [/diamond/, 'diamond'],
  [/pike/, 'pike'],
  [/push[- ]?ups?/, 'pushup'],
  [/incline.*press/, 'incline'],
  [/floor press|dumbbell (bench )?press/, 'floorpress'],
  [/bench press/, 'bench'],
  [/seated.*(shoulder|overhead) press|dumbbell.*(shoulder|overhead) press|arnold/, 'dbohp'],
  [/overhead press|military press|shoulder press/, 'ohp'],
  [/triceps? extension|skull ?crusher/, 'triext'],
  [/lateral raise|side raise/, 'lateral'],
  [/rear delt|reverse fly|reverse flye|rear fly/, 'reardelt'],
  [/inverted row|body ?weight row/, 'invrow'],
  [/(one|single)-arm.*row|dumbbell row/, 'dbrow'],
  [/\brow/, 'row'],
  [/pull[- ]?ups?|chin[- ]?ups?/, 'pullup'],
  [/barbell curl|bar curl|ez.?bar curl/, 'curl-bar'],
  [/curl/, 'curl'],
  [/goblet/, 'goblet'],
  [/bulgarian|split squat/, 'bulgarian'],
  [/lunge/, 'lunge'],
  [/squat hold|deep.*squat|malasana/, 'squathold'],
  [/(barbell|back|front).*squat|squat.*barbell/, 'squat-bar'],
  [/squat/, 'squat'],
  [/hamstring.*(stretch|hinge)/, 'hamhinge'],
  [/dumbbell.*(romanian|rdl|deadlift)|(romanian|rdl|stiff).*dumbbell/, 'rdl-db'],
  [/romanian|\brdl\b|deadlift/, 'rdl-bar'],
  [/glute bridge|hip thrust/, 'bridge'],
  [/calf/, 'calf'],
  [/plank/, 'plank'],
  [/dead ?bug/, 'deadbug'],
  [/hollow/, 'hollow'],
  [/superman/, 'superman'],
  [/cat-?cow/, 'catcow'],
  [/world.?s greatest/, 'wgs'],
  [/90\/90/, 'ninety'],
  [/open book/, 'openbook'],
  [/dislocate/, 'dislocate'],
  [/hip flexor/, 'hipflexor'],
];

const norm = (name: string) => name.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

/** Shown for an exercise with no guide of its own: safe general advice, no animation. */
export const genericGuide = (name: string): Guide => ({
  id: 'generic',
  title: name.trim() || 'This exercise',
  muscles: 'depends on the exercise',
  steps: [
    'Set up with a stable base and a weight you can control. Start lighter than you think you need.',
    'Move through a comfortable range at a steady pace, about two seconds up and two seconds down.',
    'Breathe out on the effort and in on the way back.',
    'Stop each set with one or two good reps still left in you.',
  ],
  cues: ['Keep your back neutral and your core braced for standing and bent-over moves.', 'Watch a short demo from a trusted coach or physio source if the movement is new to you.'],
  avoid: ['Swinging or bouncing to move the weight.', 'Pushing through sharp pain: stop and rest.'],
});

/** The guide for an exercise, or null when there is none (for example an exercise the person made up). */
export function guideFor(name: string): Guide | null {
  const n = norm(name);
  for (const [re, id] of RULES) if (re.test(n)) return GUIDES.find((x) => x.id === id) ?? null;
  return null;
}

/** The exercise's own guide, or the general one when there is none. */
export const guideOrGeneric = (name: string): Guide => guideFor(name) ?? genericGuide(name);
