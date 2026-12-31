/* Every exercise: the muscles it works, how to do it, and what to use if it's taken. */
const Moves = (() => {
  const Z = { q: 'quadriceps', g: 'gluteal', h: 'hamstring', a: 'adductors', c: 'calves', l: 'lower-back', b: 'abs', o: 'obliques', p: 'chest', d: 'deltoids', u: 'upper-back', t: 'trapezius', i: 'biceps', r: 'triceps', f: 'forearm' };
  const ZONES = { quadriceps: 'Quads', gluteal: 'Glutes', hamstring: 'Hamstrings', adductors: 'Inner thighs', calves: 'Calves', 'lower-back': 'Lower back', abs: 'Abs', obliques: 'Obliques', chest: 'Chest', deltoids: 'Shoulders', 'upper-back': 'Upper back', trapezius: 'Traps', biceps: 'Biceps', triceps: 'Triceps', forearm: 'Forearms' };
  const GROUPS = { x: 'Jumps and med ball', l: 'Legs', p: 'Push', u: 'Pull', c: 'Core' };
  const ALL = {};
  /* flags: x explosive, n no weight to track, e each side */
  const m = (name, group, zones, sets, reps, flags, how, feel, watch, alt = []) => { ALL[name] = { name, group, m: [...zones].map((z) => Z[z]), sets, reps, boom: flags.includes('x'), body: flags.includes('n'), each: flags.includes('e'), do: how, feel, watch, alt }; };

  m('Pogo hops', 'x', 'c', 2, 10, 'x', 'Small, fast hops with stiff ankles and almost straight legs.', 'Bouncing like a spring.', 'Sinking into your knees.', ['Jump rope', 'Ankle hops']);
  m('Jump rope', 'x', 'c', 2, 30, 'x', 'Quick, low jumps with your wrists turning the rope.', 'Light and springy.', 'Jumping too high.', ['Pogo hops', 'Ankle hops']);
  m('Ankle hops', 'x', 'c', 2, 10, 'x', 'Hop in place using just your ankles.', 'Quick off the ground.', 'Bending your knees a lot.', ['Pogo hops', 'Jump rope']);
  m('Box jump', 'x', 'qgc', 3, 3, 'x', 'Swing your arms, jump onto the box and stand tall. Step down.', 'Exploding up, landing soft.', 'A box so high you land in a deep squat.', ['Squat jump', 'Broad jump']);
  m('Squat jump', 'x', 'qgc', 3, 3, 'x', 'Dip fast, jump as high as you can and stick the landing.', 'Pushing the floor away.', 'Knees caving in when you land.', ['Box jump', 'Broad jump']);
  m('Broad jump', 'x', 'qghc', 3, 3, 'x', 'Load your hips, swing your arms and jump forward. Stick it.', 'Hips driving you forward.', 'Falling forward on the landing.', ['Box jump', 'Squat jump']);
  m('Lateral bound', 'x', 'gqac', 3, 3, 'xe', 'Push off one leg, fly sideways, land on the other and hold it.', 'The same push you make off the rubber.', 'Wobbly landings.', ['Skater hop', 'Sideways box jump']);
  m('Skater hop', 'x', 'gqac', 3, 3, 'xe', 'Hop side to side from one leg to the other.', 'Pushing the ground away.', 'Rushing before you have your balance.', ['Lateral bound', 'Sideways box jump']);
  m('Sideways box jump', 'x', 'gqac', 3, 3, 'xe', 'Stand beside a low box, jump up onto it sideways and step down.', 'Your outside leg doing the pushing.', 'Using a box that is too tall.', ['Lateral bound', 'Skater hop']);
  m('Med ball slam', 'x', 'bud', 3, 5, 'x', 'Reach tall, then throw the ball down as hard as you can.', 'Your whole body folding down.', 'Using just your arms.', ['Kneeling overhead throw', 'Fast band pulldown']);
  m('Kneeling overhead throw', 'x', 'bud', 3, 5, 'x', 'Kneel tall and throw a light med ball forward from overhead.', 'Your core snapping forward.', 'Arching your lower back.', ['Med ball slam', 'Fast band pulldown']);
  m('Fast band pulldown', 'x', 'bud', 3, 5, 'x', 'Band up high, arms long. Pull it down fast.', 'Lats and core firing together.', 'Bending your elbows.', ['Med ball slam', 'Kneeling overhead throw']);
  m('Med ball chest pass', 'x', 'pdr', 3, 5, 'x', 'Throw the ball into the wall from your chest, hard.', 'Fast hands, solid legs.', 'Leaning back.', ['Explosive push-up', 'Fast band press']);
  m('Explosive push-up', 'x', 'pdr', 3, 5, 'x', 'Lower under control, then push up fast enough to lighten your hands.', 'Pushing the floor away.', 'Your hips sagging.', ['Med ball chest pass', 'Fast band press']);
  m('Fast band press', 'x', 'pdr', 3, 5, 'x', 'Band behind you. Punch both hands forward fast.', 'Quick out, slow back.', 'Letting the band snap you back.', ['Med ball chest pass', 'Explosive push-up']);
  m('Med ball rotational throw', 'x', 'obg', 3, 4, 'xe', 'Stand sideways to the wall, load your back hip and throw.', 'Hips first, then chest, then arms.', 'Throwing it with just your arms.', ['Scoop toss', 'Fast cable rotation']);
  m('Scoop toss', 'x', 'obg', 3, 4, 'xe', 'Ball by your back hip. Scoop it into the wall underhand.', 'Your back hip driving through.', 'Your front side opening early.', ['Med ball rotational throw', 'Fast cable rotation']);
  m('Fast cable rotation', 'x', 'obg', 3, 4, 'xe', 'Light cable at chest height. Turn fast, come back slow.', 'Your hips starting the turn.', 'Going too heavy to move fast.', ['Med ball rotational throw', 'Scoop toss']);

  m('Trap bar deadlift', 'l', 'qghlt', 4, 5, '', 'Stand in the middle, chest tall, and push the floor away.', 'Legs and hips standing up together.', 'Your back rounding.', ['Dumbbell deadlift', 'Barbell deadlift', 'Leg press']);
  m('Dumbbell deadlift', 'l', 'qghlt', 4, 6, '', 'Dumbbells by your sides. Sit your hips back and stand up.', 'Your feet pressing through the floor.', 'Your back rounding.', ['Trap bar deadlift', 'Barbell deadlift', 'Leg press']);
  m('Barbell deadlift', 'l', 'qghlt', 4, 5, '', 'Bar over the middle of your feet. Brace, then push the floor away.', 'The bar sliding up your legs.', 'Your hips shooting up first.', ['Trap bar deadlift', 'Dumbbell deadlift', 'Leg press']);
  m('Leg press', 'l', 'qg', 3, 8, '', 'Feet shoulder width. Lower under control and press.', 'Your whole foot pushing.', 'Your lower back lifting off the pad.', ['Goblet squat', 'Dumbbell front squat', 'Split squat']);
  m('Split squat', 'l', 'qga', 3, 6, 'e', 'Back foot on a bench. Drop straight down, then drive up.', 'Your front leg doing the work.', 'Your front knee caving in.', ['Reverse lunge', 'Step-up', 'Flat split squat']);
  m('Reverse lunge', 'l', 'qga', 3, 6, 'e', 'Step back, lower your knee near the floor and drive up.', 'Your front heel pushing.', 'Bouncing your knee off the floor.', ['Split squat', 'Step-up', 'Flat split squat']);
  m('Step-up', 'l', 'qga', 3, 6, 'e', 'Whole foot on the box. Stand up without pushing off the floor.', 'Your top leg lifting you.', 'Jumping off your bottom foot.', ['Split squat', 'Reverse lunge', 'Flat split squat']);
  m('Flat split squat', 'l', 'qga', 3, 8, 'e', 'Long stance, both feet on the floor. Drop straight down.', 'Your front leg loaded.', 'Leaning forward.', ['Split squat', 'Reverse lunge', 'Step-up']);
  m('Romanian deadlift', 'l', 'hgl', 3, 8, '', 'Soft knees. Push your hips back and keep the bar close to your legs.', 'Your hamstrings loading up like a rubber band.', 'Your lower back rounding.', ['Dumbbell Romanian deadlift', 'Leg curl', 'Back extension']);
  m('Dumbbell Romanian deadlift', 'l', 'hgl', 3, 8, '', 'Dumbbells close to your legs. Push your hips back.', 'A stretch in your hamstrings.', 'Turning it into a squat.', ['Romanian deadlift', 'Leg curl', 'Back extension']);
  m('Leg curl', 'l', 'h', 3, 8, '', 'Pull your heels toward you, then lower slowly.', 'Your hamstrings squeezing.', 'Your hips lifting off the pad.', ['Romanian deadlift', 'Dumbbell Romanian deadlift', 'Back extension']);
  m('Back extension', 'l', 'lgh', 3, 10, 'n', 'Hinge over the pad, then come up until you make a straight line.', 'Glutes finishing the lift.', 'Arching past straight.', ['Romanian deadlift', 'Dumbbell Romanian deadlift', 'Leg curl']);
  m('Side lunge', 'l', 'agq', 2, 8, 'e', 'Step wide, sit into that hip and push back.', 'Your inner thigh stretching.', 'Your heel lifting.', ['Cossack squat', 'Side step-up', 'Inner thigh machine']);
  m('Cossack squat', 'l', 'agq', 2, 6, 'en', 'Wide stance. Sink into one side with the other leg straight.', 'Hip and inner thigh opening.', 'Forcing the depth.', ['Side lunge', 'Side step-up', 'Inner thigh machine']);
  m('Side step-up', 'l', 'agq', 2, 8, 'e', 'Stand beside a box and step up sideways.', 'Your top leg lifting you.', 'Your knee caving in.', ['Side lunge', 'Cossack squat', 'Inner thigh machine']);
  m('Inner thigh machine', 'l', 'a', 2, 12, '', 'Squeeze your legs together, then open slowly.', 'Your inner thighs working.', 'Letting the weight pull you open.', ['Side lunge', 'Cossack squat', 'Side step-up']);
  m('Goblet squat', 'l', 'qg', 2, 6, '', 'Hold the weight at your chest and sit between your knees.', 'Chest tall, feet flat.', 'Your heels lifting.', ['Leg press', 'Dumbbell front squat']);
  m('Dumbbell front squat', 'l', 'qg', 2, 6, '', 'Dumbbells on your shoulders. Sit down and drive up.', 'Your quads pushing you up.', 'Your elbows and chest dropping.', ['Goblet squat', 'Leg press']);
  m('Hip thrust', 'l', 'gh', 3, 8, '', 'Upper back on a bench. Drive your hips up and pause.', 'Your glutes squeezing at the top.', 'Arching your lower back.', ['Back extension', 'Romanian deadlift']);
  m('Calf raise', 'l', 'c', 3, 12, '', 'Rise all the way up, pause, and lower slowly.', 'A full stretch at the bottom.', 'Bouncing.', ['Pogo hops']);

  m('Dumbbell bench press', 'p', 'pdr', 3, 8, '', 'Palms turned in a little. Lower to your chest and press.', 'Shoulder blades pinned to the bench.', 'Your elbows flaring straight out.', ['Machine chest press', 'Weighted push-up', 'Dumbbell floor press']);
  m('Machine chest press', 'p', 'pdr', 3, 8, '', 'Handles at mid-chest. Press and come back slowly.', 'Your chest doing the pushing.', 'Your shoulders rolling forward.', ['Dumbbell bench press', 'Weighted push-up', 'Dumbbell floor press']);
  m('Weighted push-up', 'p', 'pdr', 3, 8, '', 'Plate on your upper back or a vest. Lower as one straight line.', 'Pushing the floor away.', 'Your hips sagging.', ['Dumbbell bench press', 'Machine chest press', 'Dumbbell floor press']);
  m('Dumbbell floor press', 'p', 'pdr', 3, 8, '', 'Lie on the floor, touch your elbows down softly and press.', 'Chest and triceps.', 'Bouncing your elbows.', ['Dumbbell bench press', 'Machine chest press', 'Weighted push-up']);
  m('Landmine press', 'p', 'dpr', 3, 8, 'e', 'Hold the end of the bar at your shoulder. Press up and forward.', 'Your shoulder blade moving with your arm.', 'Leaning back to finish.', ['Half-kneeling cable press', 'Incline dumbbell press']);
  m('Half-kneeling cable press', 'p', 'dpr', 3, 8, 'e', 'One knee down, cable behind you. Press forward.', 'Your core keeping you square.', 'Your body twisting.', ['Landmine press', 'Incline dumbbell press']);
  m('Incline dumbbell press', 'p', 'dpr', 3, 8, '', 'Low incline. Lower to your upper chest and press.', 'Upper chest and shoulders.', 'Going deep enough to pinch your shoulder.', ['Landmine press', 'Half-kneeling cable press']);
  m('Push-up', 'p', 'pdr', 2, 10, 'n', 'One straight line from head to heels. Lower and push.', 'Pushing the floor away at the top.', 'Your hips sagging.', ['Machine chest press', 'Dumbbell floor press']);
  m('Triceps pushdown', 'p', 'r', 3, 10, '', 'Elbows at your sides. Push down and come back slowly.', 'The back of your arms.', 'Your elbows drifting.', []);

  m('Chest-supported row', 'u', 'udi', 4, 8, '', 'Chest on the pad. Pull your elbows back and pause.', 'Your shoulder blades pulling together.', 'Lifting your chest off the pad.', ['Seated cable row', 'One-arm dumbbell row', 'Machine row']);
  m('Seated cable row', 'u', 'udi', 3, 8, '', 'Sit tall and pull the handle to your belly.', 'Your elbows leading.', 'Rocking back and forth.', ['Chest-supported row', 'One-arm dumbbell row', 'Machine row']);
  m('Machine row', 'u', 'udi', 3, 8, '', 'Chest on the pad. Pull and squeeze.', 'Your back, not your hands.', 'Shrugging.', ['Chest-supported row', 'Seated cable row', 'One-arm dumbbell row']);
  m('One-arm dumbbell row', 'u', 'ui', 2, 8, 'e', 'Hand on a bench. Pull the dumbbell toward your hip.', 'Your lat starting the pull.', 'Twisting to lift it.', ['Seated cable row', 'Chest-supported row']);
  m('Lat pulldown', 'u', 'ui', 3, 8, '', 'Pull the bar to your upper chest, elbows down.', 'Your lats pulling your elbows to your ribs.', 'Leaning way back.', ['Pull-up', 'Assisted pull-up', 'One-arm cable pulldown']);
  m('Pull-up', 'u', 'ui', 3, 5, 'n', 'Start from a hang and pull your chest toward the bar.', 'Your elbows driving down.', 'Kicking.', ['Lat pulldown', 'Assisted pull-up', 'One-arm cable pulldown']);
  m('Assisted pull-up', 'u', 'ui', 3, 8, '', 'Use the machine or a band. The weight you enter is the help you use.', 'Your lats doing most of it.', 'Dropping at the bottom.', ['Lat pulldown', 'Pull-up', 'One-arm cable pulldown']);
  m('One-arm cable pulldown', 'u', 'ui', 3, 8, 'e', 'Kneel under the cable and pull your elbow to your side.', 'A long stretch, then your lat squeezing.', 'Leaning over to finish.', ['Lat pulldown', 'Pull-up', 'Assisted pull-up']);
  m('Face pull', 'u', 'dut', 3, 15, '', 'Rope at face height. Pull it apart toward your ears.', 'The back of your shoulders.', 'Going too heavy.', ['Band face pull', 'Reverse fly machine']);
  m('Band face pull', 'u', 'dut', 3, 15, 'n', 'Band at face height. Pull it apart toward your ears.', 'The back of your shoulders.', 'Arching your back.', ['Face pull', 'Reverse fly machine']);
  m('Reverse fly machine', 'u', 'dut', 3, 12, '', 'Open your arms wide with soft elbows.', 'Your shoulder blades moving together.', 'Swinging the weight.', ['Face pull', 'Band face pull']);
  m('Cable external rotation', 'u', 'd', 2, 15, 'e', 'Elbow at your side. Turn your hand out, slowly.', 'The back of your shoulder.', 'Your elbow leaving your side.', ['Band external rotation', 'Side-lying dumbbell rotation']);
  m('Band external rotation', 'u', 'd', 2, 15, 'en', 'Elbow at your side. Turn your hand out, slowly.', 'The back of your shoulder.', 'Shrugging.', ['Cable external rotation', 'Side-lying dumbbell rotation']);
  m('Side-lying dumbbell rotation', 'u', 'd', 2, 12, 'e', 'Lie on your side, elbow on your ribs. Lift a light dumbbell.', 'The back of your shoulder.', 'Going too heavy.', ['Cable external rotation', 'Band external rotation']);
  m('Dumbbell curl', 'u', 'if', 3, 10, '', 'Elbows still. Curl up and lower slowly.', 'Your biceps, all the way down.', 'Swinging.', []);

  m('Pallof press', 'c', 'bo', 3, 10, 'e', 'Stand sideways to the cable. Press out and don\'t let it turn you.', 'Your core refusing to twist.', 'Leaning into it.', ['Band Pallof press', 'Cable chop', 'Dead bug']);
  m('Band Pallof press', 'c', 'bo', 3, 10, 'en', 'Band at chest height. Press out and hold it straight.', 'Your core refusing to twist.', 'Standing too close to feel it.', ['Pallof press', 'Cable chop', 'Dead bug']);
  m('Cable chop', 'c', 'bo', 3, 8, 'e', 'Pull from high to low across your body.', 'Your core connecting arms and hips.', 'Pulling with just your arms.', ['Pallof press', 'Band Pallof press', 'Dead bug']);
  m('Dead bug', 'c', 'bo', 3, 8, 'en', 'On your back. Lower the opposite arm and leg slowly.', 'Lower back glued to the floor.', 'Your back arching.', ['Pallof press', 'Band Pallof press', 'Cable chop']);
  m('Side plank', 'c', 'ob', 2, 30, 'en', 'Elbow under your shoulder, body in one line. Count reps as seconds.', 'The side of your core.', 'Your hips dropping.', ['Pallof press', 'Dead bug']);
  m('Farmer carry', 'c', 'ftob', 3, 30, '', 'Walk tall with heavy dumbbells. Count reps as steps.', 'Ribs down, grip tight.', 'Leaning side to side.', ['Side plank']);

  const flags = { boom: 'boom', body: 'body', each: 'each' };
  /* An exercise the way a workout stores it. */
  const entry = (x, sets, reps) => { const o = { name: x.name, sets: sets || x.sets, reps: reps || x.reps }; for (const f in flags) if (x[f]) o[f] = true; if (x.name === 'Split squat') o.full = 'Rear-foot elevated split squat'; return o; };
  const say = (list) => list.map((z) => ZONES[z].toLowerCase());
  const join = (w, and = 'and') => w.length < 2 ? w.join('') : w.length === 2 ? w.join(` ${and} `) : w.slice(0, -1).join(', ') + ` ${and} ` + w[w.length - 1];
  return { ALL, ZONES, GROUPS, entry, say, join };
})();
if (typeof module !== 'undefined') module.exports = Moves;
