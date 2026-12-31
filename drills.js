/* The guided throwing session: every drill, how to do it, and what goes in each kind of day. */
const Drills = (() => {
  // [name, what to do, feel you want, watch out for]
  const HOLDS = {
    S1: ['Cross-body shoulder', 'Pull one arm across your chest with the other hand. Keep that shoulder blade back.', 'A stretch in the back of the shoulder.', 'A pinch in the front means ease off.'],
    S2: ['Lat stretch', 'Hold a fence or post, sit your hips back and let your arm go long.', 'A long pull down your side, from armpit to ribs.', "Don't arch your lower back."],
    S3: ['Hip flexor', 'Kneel on one knee, squeeze that glute and shift forward a little.', 'The front of your back hip opening up.', 'Leaning back instead of squeezing the glute.'],
    S4: ['90/90 hip', 'Sit with both knees bent at 90 degrees, chest tall, and lean over your front shin.', 'Deep in the front hip.', 'Any knee pain means stop.'],
    S5: ['Pec stretch', 'Put your forearm on a wall or post and turn your chest away.', 'Across the chest, not the front of the shoulder.', 'Going too far. Keep it gentle.'],
    S6: ['Forearm stretch', 'Arm straight. Pull your fingers back for half the time, then down for the other half.', 'A light stretch along the forearm.', 'Any inner elbow pain means stop.'],
    S7: ['Calf stretch', 'Hands on a wall, one leg back with the knee straight. Lean in.', 'The back calf stretching, with that heel pressed down.', 'Your back foot turning out.']
  };
  /* Foam rolling before the jog, from the ground up. The last number is seconds on each spot. */
  const ROLL = {
    R1: ['Calves', 'Sit with the roller under one calf and lift your hips. Roll from ankle to just below the knee.', 'Medium pressure you can breathe through.', 'Rolling on the back of your knee.', 30],
    R2: ['Quads', 'Lie face down with the roller under one thigh. Roll from hip to just above the knee.', 'The front of your thigh loosening up.', 'Your lower back sagging.', 30],
    R3: ['Glutes', 'Sit on the roller, cross one ankle over the other knee and lean to that side.', 'Pressure deep in that glute.', 'Tingling down your leg means move off that spot.', 30],
    R4: ['Upper back', 'Put the roller under your shoulder blades with your hands behind your head. Roll the upper back only.', 'Your upper back opening over the roller.', 'Rolling onto your lower back.', 45],
    R5: ['Lats', 'Lie on your side with your bottom arm overhead. Roll slowly just below your armpit.', 'Pressure on the side of your back.', 'Pressing into the front of your shoulder or your armpit.', 30]
  };
  const MOVING = {
    D1: ['Jog or skip', 'Easy pace. Let your arms swing.', 'Warm, with a light sweat starting.', 'Rushing it.'],
    D2: ['Upper back rotations', 'Lie on your side with your knees stacked. Open your top arm and follow it with your eyes.', 'The turn coming from your upper back.', 'Your knees coming apart.'],
    D3: ['Ankle rocks', 'Foot flat. Drive your knee past your toes.', 'Your ankle bending and your heel staying heavy.', 'Your heel lifting.'],
    D4: ['Lunge with rotation', 'Lunge, then turn your chest over your front leg.', 'Hips stay still while your chest turns.', 'Your front knee caving in.'],
    D5: ['Side lunge with reach', 'Step wide, sit into one hip and reach overhead.', 'Inner thigh stretching, weight loaded into the hip.', 'Your heel lifting.'],
    D6: ['One-leg hinge with reach', 'Balance on one leg, push your hips back and reach forward.', 'Hamstring loading, standing foot gripping the ground.', 'Your hips twisting open.'],
    D7: ['Side shuffle, arm swings', 'Shuffle sideways and swing your arms open and closed.', 'Loose shoulders and light feet.', 'Forcing the arm swing.'],
    D8: ['A-skips', 'Skip with your knee up and your foot landing under you.', 'Quick and springy off the ground.', 'Leaning back.'],
    D9: ['Lateral bounds', 'Push off one leg, land on the other and hold it.', 'Pushing the ground away, like leaving the rubber.', 'Wobbly or loud landings.'],
    D10: ['Build-up sprints', 'Start easy and speed up the whole way. Stop at the effort shown, never all out.', 'Fast but relaxed.', 'Going all out.']
  };
  /* Stretching, from the ankles up, after a jog. Columns: light, medium, high (long toss, bullpen, sim), game.
     A number is seconds to hold each side, and stays under 60 before throwing. Text is reps. null means skip it that day. */
  const each = (n) => n + ' each side', far2 = '2 x 10 yards';
  const WARM = [
    ['D1', 120, 120, 180, 180], ['D3', each(10), each(8), each(8), each(8)], ['S7', 30, 30, 20, null],
    ['S3', 45, 30, 20, 20], ['S4', 45, 30, 20, null], ['D5', each(6), each(6), each(6), each(6)], ['D6', each(6), each(6), each(6), null], ['D4', each(6), each(6), each(6), each(6)],
    ['D2', each(8), each(6), each(6), each(6)], ['S5', 30, null, null, null], ['S2', 45, 30, 20, 20], ['S1', 30, 20, 20, 20], ['S6', 20, 20, 20, null],
    ['D7', null, far2, far2, far2], ['D8', null, far2, far2, far2], ['D9', null, each(3), each(5), each(3)], ['D10', null, '2 x 20 yards at 75%', '3 x 20 yards at 85%', '3 x 20 yards at 85%']
  ];
  const BANDS = {
    B1: ['Overhead extension', 'Lunge facing away with your elbows still. Press your palms forward.', 'The back of your arms working.', 'The clip lining up with your face or head.'],
    B2: ['Side extension', 'Lean and reach sideways, and keep breathing.', 'One long line from your hip to your fingertips.', 'Holding your breath.', 30],
    B3: ['Diagonal extension', 'Reach up and across, and keep breathing.', 'Your side and lat opening.', 'Arching your lower back.', 30],
    B4: ['Forward fly', 'Elbows slightly bent. Bring your palms together.', 'Chest working, shoulders down.', 'Letting the band yank your arms back.'],
    B5: ['Reverse fly', 'Open your arms wide.', 'Your shoulder blades pulling together.', 'Shrugging toward your ears.'],
    B6: ['Internal rotation', 'Elbow at your side. Turn your hand toward your belly.', 'The front of your shoulder, with your elbow pinned.', 'Your elbow drifting off your side.'],
    B7: ['External rotation', 'Elbow at your side. Turn your hand out.', 'The back of your shoulder.', 'Shrugging.'],
    B8: ['Elevated internal rotation', 'Elbow at shoulder height. Rotate forward.', 'Your elbow staying level.', 'Your elbow dropping.'],
    B9: ['Elevated external rotation', 'Elbow at shoulder height. Rotate back.', 'Your shoulder blade holding steady.', 'Your elbow dropping.'],
    B10: ['Reverse throw', 'Run your arm path backward.', 'The back of your shoulder in control.', 'Going fast.'],
    B11: ['Forward throw', 'Make a full, loose arm circle with your normal arm slot.', 'A loose arm, with your body leading it.', 'Muscling the band.'],
    B12: ['Band curl', 'Slow bend, slow straighten.', 'Warm, not tired.', 'Swinging your body.'],
    B13: ['Band triceps press', 'Elbows still. Press down slowly and come back slowly.', 'Warm, not tired.', 'Your elbows moving.']
  };
  const PLYOS = {
    P1: ['Reverse throws', 'Kneel or hinge facing away from the wall and throw backward.', 'The back of your shoulder doing the work while your chest turns.', 'Flinging it with just your arm.'],
    P2: ['Pivot pickoffs', 'Chest to the wall, feet planted. Turn your chest away, then turn back and throw.', 'Your chest turns first and your arm comes along for the ride.', 'Pushing the ball, or your elbow dropping below your shoulder.'],
    P3: ['Roll-ins', 'Walk in, plant your front foot and throw in one motion.', 'Smooth rhythm, with your front leg stopping you.', 'Stopping between the step and the throw.'],
    P4: ['Rockers', 'Feet in your stride. Rock back, then forward, and throw.', 'Weight loads into your back hip, then your hips go before your chest.', 'Your chest flying open early.']
  };
  const THROWS = {
    T1: ['Stretch out', 'Loose throws with some arc. Back up as your arm allows.', 'Arm loose and long, breathing easy.', 'Muscling it to reach a distance.'],
    T2: ['Light catch', 'Start close with loose throws, back up as your arm allows, and finish on a line.', 'You could keep a conversation going.', 'Speeding up at the end.'],
    T3: ['Pull-downs', 'Come back in and throw firm balls on a line.', 'The same loose arm, now aimed down.', 'Adding throws because you feel good.'],
    T4: ['Changeup catch', 'Mix changeups into your catch.', 'Fastball arm speed. Let the grip slow it down.', 'Slowing your arm.'],
    T5: ['Flat ground', 'Call the spot before each pitch.', 'Eyes locked on the glove, same finish every time.', 'Throwing without a target.'],
    T6: ['Rocker throws', 'Feet in your stride with a baseball. Rock back and throw through.', 'Weight into your back hip, then through.', 'Rushing forward.'],
    T7: ['Bullpen', "Fastballs to each side first, then your other pitches, then two pretend hitters. If today lists a pitch mix, stick to it.", 'One target and one breath before every pitch.', 'Chasing velo when you miss a spot.'],
    T8: ['Pregame pitches', 'Finish with a pretend first hitter, the last 5 at game speed.', 'Ready, not tired.', 'Leaving your best stuff in the bullpen.'],
    T9: ['Sim game', 'Pitch to live hitters like a real game. Sit down and rest between innings.', 'Compete, one pitch at a time.', 'Skipping the rest between innings.'],
    T10: ['Tryout pitches', 'Tell your coach the limit before you start. Fastballs and changeups to a spot.', 'Smooth and in control, with more in the tank.', 'Throwing for the radar gun. Your arm isn\'t built up for it yet.'],
    W1: ['Water and a breather', 'Drink, breathe and look over your plan for the first hitter.', 'Calm and still warm.', 'Sitting long enough to cool off.'],
    W2: ['Walk in', "You're ready. Tap Close and come back here after you pitch.", 'Loose and confident.', 'Extra throws because you feel nervous.']
  };
  const FINISH = {
    F5: ['Sleeper stretch', 'Lie on your throwing side, elbow in front of you and bent at 90 degrees. Use your other hand to gently press your forearm toward the floor.', 'A stretch in the back of your shoulder.', 'A pinch in the front of your shoulder means stop. Never force it.'],
    F2: ['Band rotation, Y and T raises', 'Band external rotation, then Y raises, then T raises. Light and slow.', 'The back of your shoulder. Thumbs up on Y and T.', 'Shrugging toward your ears.'],
    F3: ['Band pull-aparts', 'Straight arms. Pull the band to your chest.', 'Work between your shoulder blades.', 'Your ribs flaring.'],
    F4: ['Sprints', '6 short ones of 10 to 15 yards, then 3 of 50 to 60. Walk back between each.', 'A powerful push, then tall and relaxed at top speed.', 'Short rest that turns it into cardio.']
  };
  const ALL = { ...ROLL, ...HOLDS, ...MOVING, ...BANDS, ...PLYOS, ...THROWS, ...FINISH };
  const guide = (id) => ({ do: ALL[id][1], feel: ALL[id][2], watch: ALL[id][3] });
  const kindOf = (type) => type === 'light' ? 'light' : type === 'start' || type === 'tryout' ? 'game' : 'hard';
  /* Minutes before first pitch that each part of a game day starts. */
  const CLOCK = { 'Roll out': 60, Stretching: 55, Bands: 43, 'Plyo balls': 39, 'Stretch out': 36, Water: 24, Pregame: 20, 'Walk in': 6 };

  /* The steps for one day. dose is what the plan says for that day, ramp means the smaller counts are on. */
  function steps(type, dose = {}, ramp = false, sprint = false) {
    const kind = kindOf(type), out = [], game = type === 'start';
    const put = (stage, id, o) => out.push({ stage, id, name: ALL[id][0], ...o });
    const day = kind === 'light' ? 1 : kind === 'game' ? 4 : type === 'medium' ? 2 : 3;
    for (const id in ROLL) { const v = ROLL[id][4], two = id !== 'R4'; put('Roll out', id, { hold: v, sets: 1, sides: two ? 2 : 1, label: 'Foam roller', sub: `${v} seconds${two ? ' each side' : ''}` }); }
    for (const row of WARM) {
      const id = row[0], v = row[day]; if (!v) continue;
      if (id === 'D1') put('Stretching', id, { hold: v, sets: 1, sides: 1, label: 'Moving', sub: `${v / 60} minutes` });
      else if (typeof v === 'number') put('Stretching', id, { hold: v, sets: 1, sides: 2, label: 'Hold', sub: `${v} seconds each side` });
      else put('Stretching', id, { label: 'Moving', sub: v });
    }
    if (kind === 'game') for (const id of ['B4', 'B5', 'B6', 'B7', 'B12', 'B13']) put('Bands', id, { label: 'Light band', sub: '10 reps' });
    else for (let n = 1; n <= 11; n++) { const id = 'B' + n, s = BANDS[id][4]; put('Bands', id, s ? { hold: s, sets: 1, sides: 2, label: 'Light band', sub: s + ' seconds each side' } : { label: 'Light band', sub: kind === 'light' ? '25 smooth reps' : '10 to 12 smooth reps' }); }
    const pct = kind === 'hard' ? 60 : 50, most = kind === 'hard' ? '60% at most' : '50%';
    const plyo = (id, n, ball) => put('Plyo balls', id, { label: 'Plyo ball', n, ball, pct, most });
    const big = type === 'medium' || type === 'longtoss';
    if (ramp) { plyo('P1', 5, '450 g'); plyo('P2', 5, '450 g'); if (big) plyo('P3', 5, '450 g'); }
    else if (kind === 'game') { plyo('P1', 5, '450 g'); plyo('P2', 5, '450 g'); }
    else { plyo('P1', 10, '450 g'); plyo('P2', 10, '450 g'); plyo('P3', 10, '450, 225'); if (kind === 'hard') plyo('P4', 5, '225 g'); }
    const used = out.reduce((s, x) => s + (x.n || 0), 0), goal = dose.throws || 0, few = ramp && goal;
    const thr = (stage, id, n, o = {}) => put(stage, id, { label: 'Throwing', n: typeof n === 'number' ? n : 0, tiles: [n && [n, o.unit || 'Throws'], o.dist && [o.dist, 'Feet'], (o.effort || dose.effort) && [o.effort || dose.effort, 'Effort']].filter(Boolean).map(([v, k]) => [String(v).replace(' to ', '-'), k]), pen: o.pen, note: o.note });
    const rest = (minus) => goal ? Math.max(5, goal - used - minus) : null, far = dose.dist || (type === 'longtoss' ? 'Comfortable' : null);
    if (type === 'light') {
      const rock = !few || goal > 20;
      if (rock) thr('Throwing', 'T6', few ? 5 : '5 to 8', { effort: '3 to 5' });
      thr('Throwing', 'T2', rest(rock ? 5 : 0), { dist: dose.dist || '90 to 120' });
    } else if (type === 'medium') {
      thr('Throwing', 'T6', few ? 5 : '5 to 8'); thr('Throwing', 'T1', rest(10 + (dose.flat || 0)), { dist: far });
      thr('Throwing', 'T4', few ? 5 : 10, { dist: '60 to 75', unit: 'Changeups' });
      if (!few || dose.flat) thr('Throwing', 'T5', dose.flat || 10, { unit: 'Pitches' });
    } else if (type === 'longtoss') { thr('Throwing', 'T1', rest(5), { note: 'Go as far as is comfortable.' }); thr('Throwing', 'T3', few ? 5 : '5 to 8'); }
    else if (game) {
      thr('Stretch out', 'T1', null, { note: 'Go to your normal distance. No pull-downs today.' }); put('Water', 'W1', { label: 'Break', hold: 240, sets: 1, sides: 1, sub: '4 minutes' });
      thr('Pregame', 'T8', '20 to 25', { unit: 'Pitches' }); put('Walk in', 'W2', { label: 'Game time', sub: dose.cap ? `${dose.cap} pitches at most today` : 'Go compete' });
    } else {
      thr('Throwing', 'T1', rest(0), { effort: '6 to 7' });
      const id = { sim: 'T9', tryout: 'T10' }[type] || 'T7';
      thr('Throwing', id, dose.pitchText || String(dose.pitches || ''), { unit: 'Pitches', pen: id !== 'T10', note: dose.note });
    }
    const last = game ? 'After the game' : 'Finish';
    if (type === 'medium' || sprint) put(last, 'F4', { label: 'Sprints', sub: '9 sprints' });
    if (type === 'medium' || type === 'longtoss') put(last, 'F2', { label: 'Arm care', sub: '2 sets of 10 each' });
    if (type === 'light') put(last, 'F3', { label: 'Arm care', sub: '2 sets of 15' });
    put(last, 'F5', { label: 'Hold', hold: 60, sets: 2, sides: 1, sub: 'Throwing arm only, 2 holds of 1 minute' });
    return out;
  }
  const stages = (list) => { const out = []; list.forEach((x, i) => { const s = out[out.length - 1]; if (s && s.name === x.stage) s.n++; else out.push({ name: x.stage, from: i, n: 1 }); }); return out; };
  return { ALL, CLOCK, WARM, guide, steps, stages, kindOf };
})();
if (typeof module !== 'undefined') module.exports = Drills;
