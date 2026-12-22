(() => {
  'use strict';

  const ONE_MOVE_PER_SHOT_RULE = 'One camera movement per shot; keep camera motion instructions strictly separate from scene and subject description.';

  const CAMERA_MOVEMENT_CATEGORIES = [
    'Pan/Tilt',
    'Zoom/Lens',
    'Dolly/Track',
    'Physical Moves',
    'Human Camera',
    'Drone/Crane',
    'Specials'
  ];

  const CAMERA_MOVEMENTS = [
    {"id":"shot-01","category":"Pan/Tilt","name":"Static shot","camera":"locked-off static shot.","movement":"hold one fixed camera position for the full clip.","speed":"still and steady.","framing":"keep the same angle, height, lens distance and composition.","endState":"finish with the same framing and camera position."},
    {"id":"shot-02","category":"Pan/Tilt","name":"Pan right","camera":"pan right.","movement":"rotate the camera horizontally from left to right from one fixed point.","speed":"smooth constant rotation.","framing":"keep the horizon level while new space enters from the right side of the frame.","endState":"settle on a clear final composition."},
    {"id":"shot-02b","category":"Pan/Tilt","name":"Pan left","camera":"pan left.","movement":"rotate the camera horizontally from right to left from one fixed point.","speed":"smooth constant rotation.","framing":"keep the horizon level while new space enters from the left side of the frame.","endState":"settle on a clear final composition."},
    {"id":"shot-03","category":"Pan/Tilt","name":"Whip pan right","camera":"whip pan right.","movement":"rotate rapidly from the starting direction toward a new target on the right.","speed":"fast snap with brief motion blur during the rotation.","framing":"begin on one readable composition and land on a second readable target.","endState":"settle into a sharp final frame."},
    {"id":"shot-03b","category":"Pan/Tilt","name":"Whip pan left","camera":"whip pan left.","movement":"rotate rapidly from the starting direction toward a new target on the left.","speed":"fast snap with brief motion blur during the rotation.","framing":"begin on one readable composition and land on a second readable target.","endState":"settle into a sharp final frame."},
    {"id":"shot-04","category":"Pan/Tilt","name":"Tilt up","camera":"tilt up.","movement":"rotate the camera upward from one fixed point.","speed":"smooth constant tilt.","framing":"keep the vertical subject or architecture centered as the frame travels upward.","endState":"land on the upper target."},
    {"id":"shot-04b","category":"Pan/Tilt","name":"Tilt down","camera":"tilt down.","movement":"rotate the camera downward from one fixed point.","speed":"smooth constant tilt.","framing":"keep the vertical subject or architecture centered as the frame travels downward.","endState":"land on the lower target."},
    {"id":"shot-05","category":"Zoom/Lens","name":"Slow zoom in","camera":"slow zoom in.","movement":"slowly increase lens focal length toward a tighter frame.","speed":"gradual and even.","framing":"keep the main visual target readable as it becomes larger in frame.","endState":"finish on a stable tighter composition."},
    {"id":"shot-05b","category":"Zoom/Lens","name":"Slow zoom out","camera":"slow zoom out.","movement":"slowly decrease lens focal length toward a wider frame.","speed":"gradual and even.","framing":"keep the main visual target readable as more surrounding space appears.","endState":"finish on a stable wider composition."},
    {"id":"shot-06","category":"Zoom/Lens","name":"Fast zoom in","camera":"fast zoom in.","movement":"quickly increase lens focal length toward the main visual target.","speed":"quick decisive zoom.","framing":"keep the target centered or clearly readable during the scale change.","endState":"finish on a stable tighter composition."},
    {"id":"shot-06b","category":"Zoom/Lens","name":"Fast zoom out","camera":"fast zoom out.","movement":"quickly decrease lens focal length away from the main visual target.","speed":"quick decisive zoom.","framing":"keep the target readable as the surrounding space appears.","endState":"finish on a stable wider composition."},
    {"id":"shot-07a","category":"Zoom/Lens","name":"Crash zoom in","camera":"crash zoom in.","movement":"snap the lens rapidly toward the main visual target.","speed":"very fast and punchy.","framing":"keep the target readable through the sudden scale change.","endState":"land on a bold tighter composition."},
    {"id":"shot-07b","category":"Zoom/Lens","name":"Crash zoom out","camera":"crash zoom out.","movement":"snap the lens rapidly away from the main visual target.","speed":"very fast and punchy.","framing":"keep the target readable as the surrounding space appears.","endState":"land on a bold wider composition."},
    {"id":"shot-08","category":"Dolly/Track","name":"Dolly in","camera":"dolly in.","movement":"move the camera physically forward in a straight line toward the main subject.","speed":"smooth controlled push.","framing":"keep camera height, lens direction and subject position consistent while distance closes.","endState":"finish in a tighter composition."},
    {"id":"shot-09","category":"Dolly/Track","name":"Dolly out","camera":"dolly out.","movement":"move the camera physically backward in a straight line away from the main subject.","speed":"smooth controlled retreat.","framing":"keep lens direction and camera height consistent while more environment enters frame.","endState":"finish in a wider composition."},
    {"id":"shot-10","category":"Physical Moves","name":"Truck right","camera":"truck right.","movement":"move the camera physically to the right on a straight horizontal path.","speed":"smooth constant lateral travel.","framing":"keep the lens facing the same direction while the scene slides across frame.","endState":"finish on a clean lateral composition."},
    {"id":"shot-10b","category":"Physical Moves","name":"Truck left","camera":"truck left.","movement":"move the camera physically to the left on a straight horizontal path.","speed":"smooth constant lateral travel.","framing":"keep the lens facing the same direction while the scene slides across frame.","endState":"finish on a clean lateral composition."},
    {"id":"shot-11a","category":"Physical Moves","name":"Pedestal up","camera":"pedestal up.","movement":"move the entire camera vertically upward in a straight line.","speed":"smooth constant lift.","framing":"keep the lens level and pointed in the same direction during the vertical move.","endState":"finish with the higher framing clearly readable."},
    {"id":"shot-11b","category":"Physical Moves","name":"Pedestal down","camera":"pedestal down.","movement":"move the entire camera vertically downward in a straight line.","speed":"smooth constant descent.","framing":"keep the lens level and pointed in the same direction during the vertical move.","endState":"finish with the lower framing clearly readable."},
    {"id":"shot-12","category":"Physical Moves","name":"Slider right","camera":"slider right.","movement":"slide the camera a small distance to the right.","speed":"slow controlled constant motion.","framing":"keep foreground, subject and background layers readable as parallax shifts.","endState":"finish on a refined composition with the new right-side angle visible."},
    {"id":"shot-12b","category":"Physical Moves","name":"Slider left","camera":"slider left.","movement":"slide the camera a small distance to the left.","speed":"slow controlled constant motion.","framing":"keep foreground, subject and background layers readable as parallax shifts.","endState":"finish on a refined composition with the new left-side angle visible."},
    {"id":"shot-13","category":"Physical Moves","name":"Push past / pass-by shot","camera":"push past.","movement":"move forward past a visible foreground object, edge or opening.","speed":"smooth forward glide.","framing":"let the foreground pass close to the lens while the space beyond becomes clearer.","endState":"arrive inside or beyond the foreground layer."},
    {"id":"shot-14","category":"Physical Moves","name":"Arc right","camera":"arc right.","movement":"move on a shallow curved path around the main subject toward the right side.","speed":"smooth measured curve.","framing":"keep distance, height and subject readability consistent while the angle changes.","endState":"finish from a new right-side angle."},
    {"id":"shot-14b","category":"Physical Moves","name":"Arc left","camera":"arc left.","movement":"move on a shallow curved path around the main subject toward the left side.","speed":"smooth measured curve.","framing":"keep distance, height and subject readability consistent while the angle changes.","endState":"finish from a new left-side angle."},
    {"id":"shot-15","category":"Physical Moves","name":"Orbit clockwise","camera":"clockwise orbit.","movement":"circle clockwise around the main subject at a consistent radius.","speed":"smooth controlled orbit.","framing":"keep the subject centered while the background rotates around them.","endState":"complete the intended arc or full circle with stable framing."},
    {"id":"shot-15b","category":"Physical Moves","name":"Orbit counterclockwise","camera":"counterclockwise orbit.","movement":"circle counterclockwise around the main subject at a consistent radius.","speed":"smooth controlled orbit.","framing":"keep the subject centered while the background rotates around them.","endState":"complete the intended arc or full circle with stable framing."},
    {"id":"shot-16","category":"Dolly/Track","name":"Tracking shot","camera":"tracking shot.","movement":"move through the scene with the main subject.","speed":"match the subject's pace.","framing":"keep the subject consistently readable while the environment moves around them.","endState":"maintain a clear moving composition."},
    {"id":"shot-17","category":"Dolly/Track","name":"Follow shot / over-the-shoulder","camera":"follow shot from behind.","movement":"move behind the subject along their route at shoulder height.","speed":"match the subject's pace.","framing":"keep the back, shoulder or head as the foreground guide while the route ahead stays readable.","endState":"continue following with the subject leading the frame."},
    {"id":"shot-18","category":"Dolly/Track","name":"Reverse tracking / walk-and-talk","camera":"reverse tracking shot.","movement":"move backward in front of the walking subject.","speed":"match the subject's forward pace.","framing":"keep front-facing face and body framing stable as the background moves behind them.","endState":"hold a clear front-facing moving composition."},
    {"id":"shot-19","category":"Dolly/Track","name":"Side tracking","camera":"side tracking shot.","movement":"move parallel beside the subject along their direction of travel.","speed":"match the subject's motion.","framing":"keep the subject in side profile or three-quarter profile at a stable distance.","endState":"continue the parallel movement with clear horizontal motion."},
    {"id":"shot-20","category":"Dolly/Track","name":"Low tracking","camera":"low tracking shot.","movement":"move at ground or below-waist height alongside the subject's movement path.","speed":"match the subject, footsteps or wheels.","framing":"keep the low detail readable while the ground plane moves through frame.","endState":"finish with the low perspective clearly maintained."},
    {"id":"shot-21","category":"Dolly/Track","name":"Vehicle tracking","camera":"vehicle tracking shot.","movement":"move with the vehicle along its route.","speed":"match the vehicle's pace.","framing":"keep the vehicle stable in frame while the road or environment moves past.","endState":"maintain a clear moving vehicle composition."},
    {"id":"shot-22","category":"Dolly/Track","name":"Chase shot","camera":"chase shot.","movement":"follow a moving subject quickly along the action route.","speed":"fast, reactive and physically close.","framing":"keep the subject visible while allowing energetic reframing.","endState":"stay connected to the subject in motion."},
    {"id":"shot-23","category":"Human Camera","name":"Handheld shot","camera":"handheld shot.","movement":"hold the camera at human operator height with natural body movement.","speed":"responsive and organic.","framing":"keep the subject readable while the frame has subtle sway and micro-adjustments.","endState":"finish with a natural handheld composition."},
    {"id":"shot-24","category":"Human Camera","name":"Body-mounted camera / Snorricam","camera":"body-mounted Snorricam.","movement":"keep the camera fixed relative to the subject's torso or face while the subject moves.","speed":"match the subject's body motion.","framing":"keep the subject close, centered and facing the camera as the background moves around them.","endState":"finish with the subject still locked in frame."},
    {"id":"shot-25","category":"Drone/Crane","name":"Crane up","camera":"crane up.","movement":"travel smoothly upward through open space.","speed":"slow controlled vertical lift.","framing":"keep the subject or location readable as the camera rises.","endState":"finish with the higher scale clearly visible."},
    {"id":"shot-25b","category":"Drone/Crane","name":"Crane down","camera":"crane down.","movement":"travel smoothly downward through open space.","speed":"slow controlled vertical descent.","framing":"keep the subject or location readable as the camera descends.","endState":"finish with the lower subject or destination clearly visible."},
    {"id":"shot-26","category":"Drone/Crane","name":"Drone push in","camera":"drone push in.","movement":"fly smoothly forward through open space toward the subject or destination.","speed":"controlled aerial glide.","framing":"keep the route and destination readable as the camera approaches.","endState":"arrive at a closer aerial composition."},
    {"id":"shot-26b","category":"Drone/Crane","name":"Drone pull back","camera":"drone pull back.","movement":"fly smoothly backward away from the subject or destination.","speed":"controlled aerial retreat.","framing":"keep the subject readable as more landscape appears.","endState":"finish on a wider aerial composition."},
    {"id":"shot-27","category":"Drone/Crane","name":"Helicopter shot","camera":"helicopter-style aerial shot.","movement":"move from high altitude along a broad gradual flight path.","speed":"steady controlled aerial motion.","framing":"keep the landscape or distant moving subject readable at wide scale.","endState":"finish on a stable high-altitude composition."},
    {"id":"shot-s1","category":"Specials","name":"First-person view","camera":"first-person view.","movement":"move forward at human eye height from the character's perspective.","speed":"natural walking or reaching pace.","framing":"use visible hands, arms or body edges as the viewer's physical reference.","endState":"arrive at the next point of action from the same point of view."},
    {"id":"shot-s2","category":"Specials","name":"Tilt-shift","camera":"tilt-shift miniature view.","movement":"hold or glide from a high angled view over the scene.","speed":"small precise movement.","framing":"keep a narrow band of sharp focus across the key subject area with soft blur above and below.","endState":"finish with the miniature-scale view intact."},
    {"id":"shot-s3","category":"Specials","name":"Infinite zoom","camera":"infinite zoom.","movement":"zoom continuously inward toward the exact center target.","speed":"smooth accelerating zoom.","framing":"keep the circular target centered as it expands.","endState":"finish when the next visual world fills the frame."},
    {"id":"shot-s4","category":"Specials","name":"Earth zoom out","camera":"earth zoom out.","movement":"pull upward from the starting point through street, city, landscape and planet scale.","speed":"rapid expanding zoom out.","framing":"keep the original location centered as scale grows.","endState":"finish on a planet-scale view with the starting point still implied at center."},
    {"id":"shot-s5","category":"Specials","name":"Time-lapse","camera":"locked-camera time-lapse.","movement":"hold one fixed camera position while time moves rapidly forward.","speed":"fast time compression with a stable camera.","framing":"keep the same composition and horizon as motion passes through the frame.","endState":"finish from the same camera angle with visible passage of time."},
    {"id":"shot-s6","category":"Specials","name":"Pass-through objects","camera":"pass-through movement.","movement":"move forward toward a visible object, surface or barrier and continue into the space beyond.","speed":"smooth centered glide.","framing":"keep the opening or surface centered as the transition point.","endState":"arrive inside the revealed space beyond."}
  ];

  const CARTOON_STYLE_PRESETS = {
    none: {
      id: 'none',
      label: 'None / Standard',
      summary: 'Use your own visual style or general defaults.',
      fields: null
    },
    'ink-cartoon-shorts': {
      id: 'ink-cartoon-shorts',
      label: 'Ink Cartoon Shorts',
      summary: 'Bold linework, expressive character/framing cadence, clean color contrast, and no-text/no-watermark/no-morphing guardrails.',
      fields: {
        visualMedium: '2D Ink Cartoon Animation (bold hand-inked linework & crisp cel shapes)',
        visualColorLighting: 'Bold consistent ink outlines, high-clarity color contrast, clean flat-to-cel color blocking, and crisp directional shadows across cuts.',
        visualGuardrails: [
          'No unrequested on-screen text baked into generated frames',
          'No watermarks, logos, or corner badges',
          'Avoid limb/prop morphing and distortion across motion'
        ],
        shotFramingRules: 'Use punchy expressive character framing cadence (1.5-2.5s opening cuts), alternate wide, medium, and reaction close-ups, hold the final beat, and trim tails before morphing drift.',
        characterRefLock: 'Lock bold ink line weight, character silhouette proportions, expression sheet, and palette across all shots.'
      }
    },
    'stylized-narrative-cartoon': {
      id: 'stylized-narrative-cartoon',
      label: 'Stylized Narrative Cartoon',
      summary: 'Multi-location continuity, recurring character/prop/vehicle consistency, clear caption timing, and smooth scene transitions.',
      fields: {
        visualMedium: '2D Stylized Narrative Cartoon (cohesive animated story style)',
        visualColorLighting: 'Cohesive storybook palette across connected locations, consistent character shading, and balanced atmospheric lighting continuity.',
        visualGuardrails: [
          'No unrequested on-screen text baked into generated frames',
          'No watermarks, logos, or corner badges',
          'Avoid limb/prop morphing and distortion across motion'
        ],
        characterRefLock: 'Lock character model sheets, facial proportions, wardrobe, and multi-angle turnarounds across every location.',
        recurringContinuityNotes: 'Maintain strict multi-location continuity and identical recurring character, prop, and vehicle consistency across all scenes.',
        captionTimingNotes: 'Keep spoken lines paired with crisp 2-4 word caption chunks and clear scene/title callouts inside center safe margins.',
        sceneTransitionNotes: 'Use smooth continuity-matched scene transitions (ambient audio bridges, visual match-cuts, and clean beats between locations).'
      }
    }
  };

  const REFERENCE_VIDEO_FORMULAS = {
    none: {
      id: 'none',
      label: 'None / Custom',
      summary: 'Keep your own visual look, framing, pacing, and narrative structure.',
      visualLook: '',
      framingAndSubtitles: '',
      flowFeasibleDuration: '',
      hookAndBeats: '',
      dialogueAndSound: '',
      cameraAndMotion: '',
      actShiftAndEnding: '',
      fields: null
    },
    'stylized-comedy-rewind': {
      id: 'stylized-comedy-rewind',
      label: 'Stylized 2D/3D Comedy — Rewind Hook & Visual Escalation',
      summary: 'Stylized 2D/3D-blend animation with graphic-novel shading, rewind from payoff frame, 1 short line/clip, constant physical motion, and act-shift color change (~45-67s).',
      visualLook: 'Stylized 2D/3D-blend animation, bold shapes, graphic-novel shading, exaggerated readable expressions (forgiving of AI stiffness); landscape 16:9; ~45-67s.',
      framingAndSubtitles: 'Landscape 16:9 framing; small centered burned-in bottom subtitles matching sparse dialogue.',
      flowFeasibleDuration: '~45-67s across 8-12 escalating clips (all clips <= max single-clip limit).',
      hookAndBeats: 'Open on the funniest/most impossible payoff frame first, then rewind to calm setup -> one simple everyday/domestic conflict escalating visually each clip (normal -> bigger -> absurd -> confrontation -> reset/compromise -> punchline).',
      dialogueAndSound: 'Sparse dialogue (max 1 short line per clip; reaction close-ups are the script); small centered burned-in bottom subtitles; silence right before the outburst.',
      cameraAndMotion: 'Punchy cuts between wides and extreme close-ups, quick push-ins on reactions, close-up prop/hand inserts; constant physical movement (nobody stands still delivering lines).',
      actShiftAndEnding: 'Color/lighting shift marks the act change (e.g., warm golden -> cold blue night); punchline + black title card with series title and creator handle.',
      fields: {
        visualMedium: 'Stylized 2D/3D-blend animation, bold shapes, graphic-novel shading, exaggerated readable expressions',
        visualColorLighting: 'Bold graphic-novel contrast; shift color/lighting dramatically to mark act changes (e.g., warm golden setup -> cold blue night confrontation).',
        shotFramingRules: 'Open on payoff frame then rewind; punchy cuts between wides, close-up prop/hand inserts, and extreme close-ups; keep subjects in constant physical movement.',
        captionTimingNotes: 'Max 1 short spoken line per clip with small centered bottom subtitles; reaction close-ups carry the beat.',
        sfxMusicBalance: 'Punchy comedic SFX and silence drop right before outbursts; keep brief dialogue crystal clear.',
        sceneTransitionNotes: 'Snap rewind transition after opening hook; color/lighting act shift into final beat + black series/handle title card.',
        pacingNotes: 'Visual escalation each clip: normal -> bigger -> absurd -> confrontation -> reset/compromise -> punchline (~45-67s).'
      }
    },
    'cgi-family-sitcom': {
      id: 'cgi-family-sitcom',
      label: 'Polished 3D CGI Family Sitcom — Misunderstanding & Cliffhanger',
      summary: 'Feature-quality 3D CGI interiors, 16:9 letterboxed in 9:16 with bold lower-bar captions, instant 3s misunderstanding hook, sitcom escalation, and cliffhanger card (recommended 45-60s Flow cut).',
      visualLook: 'Polished feature-quality 3D CGI animation with warm photoreal lighting and lived-in interiors.',
      framingAndSubtitles: 'Landscape 16:9 scene letterboxed inside a 9:16 vertical player with thick top/bottom black bars; large white burned-in subtitles inside the lower black bar (readable muted, never covering faces).',
      flowFeasibleDuration: 'Full episodic format runs ~2:30+ (many clips); recommended Flow-feasible cut: 45-60s using the exact same beat engine.',
      hookAndBeats: 'Instant misunderstanding in the first 3 seconds (zero slow setup); recurring household cast with 1 theatrical comic lead (clear obsessive want), 1 calm amused foil, 1 exasperated straight man. Misunderstanding -> lead escalates via their own "solutions" -> reveal/misheard twist -> reversal/damage control -> punchline.',
      dialogueAndSound: 'Fast sitcom dialogue timing (compatible with any chosen accent/dialect in Voice & Delivery), 1 punchline per clip, short reaction pause after jokes; large white burned-in subtitles in the lower black bar.',
      cameraAndMotion: 'Mostly static wide/medium room shots cutting to tighter two-shots and reaction close-ups (facepalms, subtle push-ins).',
      actShiftAndEnding: 'End on a cliffhanger card ("Next part / link in bio").',
      fields: {
        visualMedium: 'Polished feature-quality 3D CGI animation with expressive household characters',
        visualColorLighting: 'Warm photoreal interior lighting and consistent lived-in household color palette across cuts.',
        platformFormattingNotes: 'Render 16:9 scene letterboxed inside 9:16 vertical player with thick top/bottom black bars; place large white burned-in subtitles inside the lower black bar (never covering faces).',
        shotFramingRules: 'Mostly static wide/medium room shots cutting to tighter two-shots and reaction close-ups (facepalms, subtle push-ins); short reaction pause after each punchline.',
        captionTimingNotes: 'Large white burned-in subtitles inside the lower black bar; fast sitcom cadence with 1 punchline per clip.',
        sfxMusicBalance: 'Crisp fast sitcom dialogue forward with expressive timing beats; light comedic stings after punchlines.',
        sceneTransitionNotes: 'Tight comedic straight cuts between reaction close-ups; close on a cliffhanger card ("Next part / link in bio").',
        pacingNotes: 'Instant 3s misunderstanding -> self-inflicted escalations -> misheard reveal -> reversal -> punchline + cliffhanger (recommended 45-60s Flow cut).'
      }
    },
    'glossy-3d-encounter-loop': {
      id: 'glossy-3d-encounter-loop',
      label: 'Glossy 3D Character Comedy — Recurring Lead & Encounter Loop',
      summary: 'Bright saturated glossy 3D animation, letterboxed vertical framing, blunt 3s opening question, recurring lead + encounter loop, quotable catchphrase, and open continuing ending (45-60s cut).',
      visualLook: 'Bright, saturated AI 3D animation, glossy finish, exaggerated readable facial expressions (inspect lip-sync closely in QA).',
      framingAndSubtitles: 'Landscape scene letterboxed inside a vertical/near-square frame with thick black bars; large white burned-in subtitles in the lower black bar.',
      flowFeasibleDuration: 'Full 3-encounter arc runs ~2:55; recommended Flow-feasible cut: 45-60s single-encounter episode using the same loop (with optional 3-encounter scaling).',
      hookAndBeats: 'Blunt, disarming opening question in the first 3 seconds defining premise and comedy immediately; 1 recurring comic lead with an unmistakable signature outfit/silhouette and single obsessive mission, placed in a fish-out-of-water or contrasting setting. Repeatable pitch -> qualification checks -> unexpected twist -> escape punchline.',
      dialogueAndSound: 'Signature quotable catchphrase; high dialogue density with large white lower-bar subtitles (readable muted).',
      cameraAndMotion: 'Hard-cut reaction close-ups and static medium two-shots keeping both characters readable.',
      actShiftAndEnding: 'Unresolved/open ending — the mission continues in the next episode.',
      fields: {
        visualMedium: 'Bright saturated AI 3D animation with glossy finish and exaggerated readable facial expressions (inspect lip-sync in QA)',
        visualColorLighting: 'High-saturation glossy studio/street palette with crisp contrast separating the lead silhouette from contrasting settings.',
        platformFormattingNotes: 'Letterbox landscape frame inside vertical/near-square bars; place large white burned-in subtitles in the lower black bar.',
        shotFramingRules: 'Static medium two-shots paired with hard-cut reaction close-ups; prioritize readable facial reactions and inspect lip-sync closely.',
        captionTimingNotes: 'Large white burned-in subtitles in lower black bar timed to high-density banter and signature catchphrase.',
        sfxMusicBalance: 'Lead dialogue punchy and forward with comedic pop accents on reaction cuts.',
        sceneTransitionNotes: 'Rapid hard cuts on joke beats; finish on an unresolved/open ending continuing the mission.',
        pacingNotes: '3s disarming opening question -> repeatable pitch & qualification checks -> twist -> escape punchline (recommended 45-60s single-encounter Flow cut).'
      }
    },
    'historical-epic-trailer': {
      id: 'historical-epic-trailer',
      label: 'Photorealistic Historical Epic — 3-Speed Trailer / Short',
      summary: 'Photorealistic live-action epic with teal-and-orange grading, fog/sunrise aerial hook, symbolic object anchor, Slow->Fast->Slow 3-speed pacing, corner watermark, and legacy disclaimer card (30-45s trailer).',
      visualLook: 'Photorealistic AI live-action historical epic, teal-and-orange grading, golden-hour exteriors, blue night/torchlight interiors, shallow depth of field in close-ups; landscape 16:9.',
      framingAndSubtitles: 'Landscape 16:9; no burned-in subtitle bar (use subtle corner watermark instead).',
      flowFeasibleDuration: 'Full 10+ min epics exceed typical credit budgets; recommended Flow-feasible cut: 30-45s trailer cut (scale reveal -> gate/standoff line -> 1 climax beat -> legacy end card).',
      hookAndBeats: 'Atmospheric aerial/scale reveal emerging from fog/sunrise + deep narrator (no twist needed); anchor theme early through a symbolic object (material value vs. memory/legacy).',
      dialogueAndSound: 'Narration-led sound design with sparse formal quotable standoff lines and ambient battle/music cues; zero burned-in subtitle bar.',
      cameraAndMotion: '3-speed pacing: Slow sweeping world-building & fog aerials -> Fast handheld/short-cut action climax with dust/sparks -> Slow elegiac aftermath aerials.',
      actShiftAndEnding: 'Closed emotional legacy refrain + dark end card with a clear historical-fiction disclaimer.',
      fields: {
        visualMedium: 'Photorealistic AI live-action historical epic (golden-hour exteriors, blue torchlight interiors, shallow DOF close-ups)',
        visualColorLighting: 'Teal-and-orange color grading; fog/golden-hour wide exteriors contrasted with blue night torchlight interiors.',
        platformFormattingNotes: 'Keep clean 16:9 frame without burned-in subtitle bars; place only a subtle corner watermark if requested.',
        shotFramingRules: '3-speed pacing: slow sweeping scale reveals -> fast short-cut handheld climax with dust/sparks -> slow elegiac aftermath.',
        captionTimingNotes: 'Minimal burned-in captions; let narration and formal standoff lines breathe with atmospheric pacing.',
        sfxMusicBalance: 'Deep narration-led sound design over dramatic orchestral swells and grounded ambient battle/environment SFX.',
        sceneTransitionNotes: 'Atmospheric fog/light dissolves between slow beats, punchy climax cuts, closing on dark legacy end card + historical-fiction disclaimer.',
        pacingNotes: 'Recommended 30-45s trailer cut: aerial scale reveal + symbolic object -> standoff line -> 1 fast climax beat -> legacy end card.',
        brandingMusicNotes: 'Subtle corner watermark + dark closing legacy card containing historical-fiction disclaimer (only when provided/enabled).'
      }
    },
    'cinematic-spec-commercial': {
      id: 'cinematic-spec-commercial',
      label: 'Cinematic Spec Commercial — Muted Visual Story',
      summary: 'Dusk/golden poster-frame aesthetic (16:9 or 9:16), ~30s (5-6 clips of 5s), 2 core characters, 100% muted readability, locked signature accent color, and 1-line slogan card.',
      visualLook: 'AI commercial aesthetic, dusk/golden lighting, poster-frame shots; landscape 16:9 (adaptable to 9:16).',
      framingAndSubtitles: 'Must read 100% muted with zero dialogue dependency; lock one signature accent/brand color across hero costume, key prop/bag, and end card.',
      flowFeasibleDuration: 'Most Flow-feasible format — ~30s (5-6 clips of 5s), 2 core characters, zero dialogue dependency.',
      hookAndBeats: 'Relatable problem close-up (no dialogue) -> obstacle wide shot (everyday friction/chaos) -> hero in dynamic motion -> delivery/handover -> warm shared payoff -> static clean end card.',
      dialogueAndSound: 'Zero dialogue dependency (must read 100% muted); expressive ambient sound and cohesive music lift.',
      cameraAndMotion: 'Smooth dynamic tracking contrasting stuck obstacle vs. free hero, clean poster-frame wide/close-up compositions.',
      actShiftAndEnding: 'Clean colored end card matching the signature accent color with a crisp 1-line slogan naming the obstacle and promise + wordmark (plus optional spec/series day counter note).',
      fields: {
        visualMedium: 'High-polish AI live-action spec commercial with poster-frame compositions',
        visualColorLighting: 'Dusk/golden-hour warmth with one locked signature accent color repeating across hero wardrobe, key prop/package, and end card.',
        platformFormattingNotes: 'Designed for 100% muted visual storytelling in 16:9 or 9:16 without relying on heavy speech.',
        shotFramingRules: 'Poster-frame shots (~5s per clip): problem close-up -> obstacle wide -> smooth tracking hero motion -> handover -> warm payoff -> static slogan end card.',
        captionTimingNotes: 'Minimal optional kinetic words; end card carries a crisp 1-line slogan (obstacle + promise) and wordmark.',
        sfxMusicBalance: 'Tactile ambient sound design + cohesive music build carrying emotional payoff (zero dialogue required).',
        sceneTransitionNotes: 'Motion-matched cuts from obstacle friction into smooth hero glide, settling cleanly onto static brand-color end card.',
        pacingNotes: '~30s spec commercial (5-6 clips of 5s each) featuring 2 core characters and one signature brand color thread.'
      }
    }
  };

  function stripHexCodes(text) {
    return String(text || '')
      .replace(/\(\s*#[0-9a-f]{3,8}(?:\s*[,;/]\s*#[0-9a-f]{3,8})*\s*\)/gi, '')
      .replace(/#[0-9a-f]{3,8}\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.;:])/g, '$1')
      .trim();
  }

  function buildVerbatimAnchor(castItem) {
    const c = castItem && typeof castItem === 'object' ? castItem : {};
    if (!c) return '';
    if (c.verbatimAnchor && String(c.verbatimAnchor).trim()) {
      return stripHexCodes(c.verbatimAnchor);
    }
    const segments = [];
    const namePart = stripHexCodes(c.name || '');
    const idParts = [
      stripHexCodes(c.fixedLookMarkers || ''),
      c.identityAge ? `age ${stripHexCodes(c.identityAge)}` : '',
      stripHexCodes(c.identityBuild || ''),
      stripHexCodes(c.identityFace || ''),
      stripHexCodes(c.identitySurface || ''),
      stripHexCodes(c.identityHairHeadwear || ''),
      stripHexCodes(c.identityMarkers || '')
    ].filter(Boolean);
    const visualFallback = stripHexCodes(c.appearance || '');
    const wardrobeParts = [
      stripHexCodes(c.outfitLeftRight || ''),
      stripHexCodes(c.wardrobeLayers || ''),
      c.wardrobeFootwear ? `footwear: ${stripHexCodes(c.wardrobeFootwear)}` : '',
      c.wardrobeAsymmetry ? `asymmetry: ${stripHexCodes(c.wardrobeAsymmetry)}` : ''
    ].filter(Boolean);
    const wardrobeFallback = stripHexCodes(c.wardrobe || '');

    if (namePart) segments.push(`${namePart}:`);
    if (idParts.length) {
      segments.push(idParts.join(', '));
    } else if (visualFallback) {
      segments.push(visualFallback);
    }
    if (!idParts.length && !visualFallback) {
      // Nothing visual defined for look yet
    } else if (idParts.length && visualFallback && !idParts.join(' ').toLowerCase().includes(visualFallback.toLowerCase())) {
      segments.push(`(${visualFallback})`);
    }
    if (wardrobeParts.length) {
      segments.push(`wearing ${wardrobeParts.join(', ')}`);
    } else if (wardrobeFallback) {
      segments.push(`wearing ${wardrobeFallback}`);
    }
    const raw = segments.join(' ').replace(/\s+/g, ' ').trim();
    if (!raw) return '';
    const words = raw.split(/\s+/);
    if (words.length > 45) {
      return `${words.slice(0, 44).join(' ')}...`;
    }
    return raw.endsWith('.') ? raw : `${raw}.`;
  }

  function buildFourPanelTurnaroundPrompt(castItem, visualStyleContext = '') {
    const c = castItem && typeof castItem === 'object' ? castItem : {};
    const subjectName = stripHexCodes(c.name || '') || 'Subject';
    const styleDesc = stripHexCodes(visualStyleContext) || 'the active project visual style';

    const traitTokens = [
      c.appearance ? stripHexCodes(c.appearance) : '',
      c.fixedLookMarkers ? `fixed look & markers: ${stripHexCodes(c.fixedLookMarkers)}` : '',
      c.outfitLeftRight ? `outfit & left/right details: ${stripHexCodes(c.outfitLeftRight)}` : '',
      !c.outfitLeftRight && c.wardrobe ? `outfit: ${stripHexCodes(c.wardrobe)}` : '',
      c.verbatimAnchor ? stripHexCodes(c.verbatimAnchor) : '',
      c.identityAge ? `age ${stripHexCodes(c.identityAge)}` : '',
      c.identityBuild ? `proportions ${stripHexCodes(c.identityBuild)}` : '',
      c.identityFace ? `face/eyes ${stripHexCodes(c.identityFace)}` : '',
      c.identitySurface ? `surface/tone ${stripHexCodes(c.identitySurface)}` : '',
      c.identityHairHeadwear ? `hair/headwear ${stripHexCodes(c.identityHairHeadwear)}` : '',
      c.identityMarkers ? `markers ${stripHexCodes(c.identityMarkers)}` : '',
      c.wardrobeLayers ? `garments ${stripHexCodes(c.wardrobeLayers)}` : '',
      c.wardrobeFootwear ? `footwear ${stripHexCodes(c.wardrobeFootwear)}` : '',
      c.wardrobeAsymmetry ? `left/right asymmetry ${stripHexCodes(c.wardrobeAsymmetry)}` : ''
    ].filter(Boolean);

    const subjectSpec = traitTokens.length
      ? `${subjectName} — exact locked traits: ${traitTokens.join('; ')}.`
      : `${subjectName} — strictly matching the subject description defined in the project pack without inventing unstated traits.`;

    return [
      `Single wide 16:9 horizontal 4-panel studio character turnaround sheet with clean hairline separation between panels, rendered strictly in ${styleDesc}.`,
      `Subject specification (pull 100% from defined lock details — never invent unstated gender, skin tone, hair, clothing, or realism): ${subjectSpec}`,
      'Panel 1 (far left, portrait crop): Large tight head-and-shoulders close-up portrait (near-front / slight angle, calm neutral expression, clearly showing defined facial features, surface render style, hair or headwear, upper neckline, and any defined head/face accessories).',
      'Panel 2: Full-body front view, standing straight, relaxed neutral posture, arms naturally at sides, head-to-toe including defined footwear (if any).',
      'Panel 3: Full-body left side profile view, facing left, arms naturally at sides, head-to-toe matching exact head/hair silhouette, profile proportions, outfit shape/fit, and footwear profile (if any).',
      'Panel 4 (far right): Full-body back view, facing directly away from camera, showing back of head/hair/headwear, back garment construction, sleeves/arms, lower-body silhouette, and footwear (if any) from behind.',
      'Alignment & backdrop: Top-of-head and foot baselines aligned consistently across Panels 2-4; solid seamless neutral medium-gray studio backdrop across all 4 panels with only a subtle soft floor contact shadow directly under the feet.',
      'Lighting: Soft, flat, even neutral studio lighting across every panel (no harsh dramatic shadows, no colored rim lights, no mood tinting, no extra props or room scenery).',
      'Negative constraint: Zero baked-in text, character names, labels, panel numbers, arrows, logos, watermarks, or color/hex swatches drawn anywhere on the image.'
    ].join(' ');
  }

  function buildEmptySetLocationPrompt(locItem, visualStyleContext = '') {
    const l = locItem && typeof locItem === 'object' ? locItem : {};
    const locName = stripHexCodes(l.name || '') || 'Main Location';
    const styleDesc = stripHexCodes(visualStyleContext) || 'the active project visual style';
    const layoutText = [
      l.layoutLandmarks,
      l.locProportions,
      l.locDoorsWindows,
      l.locLandmarks,
      l.mapLeft ? `Left: ${l.mapLeft}` : '',
      l.mapCenter ? `Center: ${l.mapCenter}` : '',
      l.mapRight ? `Right: ${l.mapRight}` : '',
      l.mapBack ? `Back: ${l.mapBack}` : '',
      l.mapReverseAngle ? `Reverse angle: ${l.mapReverseAngle}` : ''
    ].map(stripHexCodes).filter(Boolean).join('; ');
    const lightingText = [
      l.lighting,
      l.lightingTimeNotes,
      l.locSceneState,
      l.lightAxisLock
    ].map(stripHexCodes).filter(Boolean).join('; ');
    const exclusions = stripHexCodes(l.avoidMustNotChange || l.locExclusions || '')
      || 'no extra doors or windows, no moved furniture, no random crowds or vehicles, no garbled signage or baked-in text';

    return [
      `Empty-set wide establishing still frame (zero people, completely uninhabited set) of "${locName}", rendered in ${styleDesc}.`,
      l.environment ? `Setting: ${stripHexCodes(l.environment)}.` : '',
      layoutText ? `Key layout & landmarks: ${layoutText}.` : 'Lock permanent room proportions, walls, doorways, and fixed structures.',
      l.paletteProps ? `Palette & fixed props: ${stripHexCodes(l.paletteProps)}.` : '',
      lightingText ? `Lighting & time of day: ${lightingText}.` : '',
      '180-degree axis rule: establish clean primary doorway/light direction so camera angles stay consistent without flipping doors or shadows mid-scene.',
      `Strict exclusions (must NOT appear): ${exclusions}. Zero characters or bystanders anywhere in frame.`
    ].filter(Boolean).join(' ');
  }

  function formatCameraPresetLine(preset) {
    if (!preset) return '';
    return `${preset.name} [${preset.category}] — Camera: ${preset.camera} Movement: ${preset.movement} Speed: ${preset.speed} Framing: ${preset.framing} End: ${preset.endState}`;
  }

  function formatCameraMovementsSummary(ids) {
    if (!Array.isArray(ids) || !ids.length) return '';
    return ids
      .map((id) => CAMERA_MOVEMENTS.find((item) => item.id === id))
      .filter(Boolean)
      .map(formatCameraPresetLine)
      .join('\n');
  }

  const CHANNEL_GUARDRAIL_PRESETS = {
    'General Creator / Storytelling': 'Clean continuity, varied visuals, no unrequested watermarks or text',
    'Education / Explainer': 'Accurate facts only, clear visual diagrams, calm pacing',
    'Product / UGC Ad': 'Phone-camera authenticity, no unverified claims or invented stats, consistent product look',
    'Finance / Business': 'No guaranteed-return claims, clear educational framing',
    'Health & Wellness': 'No fake AI doctors or clinicians, grounded educational claims, varied everyday visuals',
    'None / Custom Only': 'Use only your custom channel rules'
  };

  // Six plain-English topic pillars for the main screen (legacy values remain supported in GENRE_PROFILES)
  const TOPIC_PILLARS = [
    { value: 'Drama / Thriller / Mystery', label: 'Story & Drama', hint: 'Suspense, human stories, twists.' },
    { value: 'Comedy / Skits', label: 'Comedy & Skits', hint: 'Everyday humor and quick punchlines.' },
    { value: 'Education / Explainers', label: 'Explainers & How-To', hint: 'Clear ideas, history, and visual breakdowns.' },
    { value: 'Tech / Reviews', label: 'Tech, Business & Reviews', hint: 'Products, gear tests, money, and workflows.' },
    { value: 'Health & Wellness (50+)', label: 'Health & Lifestyle', hint: 'Steady energy, mobility, sleep, and travel.' },
    { value: 'Custom / Freeform', label: 'Custom topic', hint: 'Type any topic or genre below.' }
  ];

  const UGC_TOPIC_IDEAS = [
    {
      id: 'ugc-voice-note-problem',
      pillar: 'Tech / Reviews',
      label: 'Candid Problem -> Solution Voice Note',
      roughIdea: 'Casual phone voice-note walking through the exact everyday problem moment and how this product fits',
      subjectNoun: 'a casual phone voice-note showing how this product fits the problem moment',
      keySteps: [
        'Call out the exact everyday friction moment like talking to a friend',
        'Show what can honestly appear on screen using only supplied product facts'
      ]
    },
    {
      id: 'ugc-three-beat-demo',
      pillar: 'Tech / Reviews',
      label: '3-Beat Honest Everyday Demo',
      roughIdea: 'Relatable hook, practical on-screen walkthrough using supplied facts only, and low-pressure close',
      subjectNoun: 'a three-beat phone walkthrough grounded in real everyday use',
      keySteps: [
        'Open on the specific problem moment without announcer hype or buzzwords',
        'Demonstrate cleanly at ~3 spoken words per second with a grounded close'
      ]
    }
  ];

  // Two concise starter ideas per pillar
  const TOPIC_IDEAS = [
    {
      id: 'drama-late-message',
      pillar: 'Drama / Thriller / Mystery',
      label: 'The 2 AM Voicemail',
      roughIdea: 'A late-night commuter gets a voicemail from their own phone number warning them to miss their stop',
      subjectNoun: 'a strange late-night voicemail from the caller’s own number',
      keySteps: [
        'Open on a quiet night platform as the commuter checks an eerie voicemail',
        'Build tension through subtle shadows and an unexpected clue in the crowd'
      ]
    },
    {
      id: 'drama-sealed-letter',
      pillar: 'Drama / Thriller / Mystery',
      label: 'The Locked Box',
      roughIdea: 'Two siblings clean out a quiet study and discover a sealed envelope with only one name on it',
      subjectNoun: 'two siblings finding a hidden envelope in an old study',
      keySteps: [
        'Show quiet tension between the siblings sorting keepsakes',
        'Reveal the sealed letter and a small brass key that changes everything'
      ]
    },
    {
      id: 'comedy-smart-fridge',
      pillar: 'Comedy / Skits',
      label: 'Honest Smart Fridge',
      roughIdea: 'A smart fridge refuses to unlock at midnight until the owner defends their snack choices',
      subjectNoun: 'a judgmental smart fridge staging a midnight snack intervention',
      keySteps: [
        'Set up an innocent midnight snack mission in a quiet kitchen',
        'Escalate deadpan negotiation until the fridge unlocks for one carrot'
      ]
    },
    {
      id: 'comedy-open-tabs',
      pillar: 'Comedy / Skits',
      label: '47 Open Browser Tabs',
      roughIdea: 'Every open browser tab acts like a noisy coworker while someone tries to send one simple email',
      subjectNoun: 'noisy browser tabs interrupting one simple email',
      keySteps: [
        'Start calm at a clean desk with one goal: send one quick reply',
        'Interrupt rapidly with random shopping, trivia, and old tabs until two hours vanish'
      ]
    },
    {
      id: 'edu-moon-illusion',
      pillar: 'Education / Explainers',
      label: 'Why the Horizon Moon Looks Huge',
      roughIdea: 'Explaining the simple brain shortcut that makes a rising moon look giant near buildings',
      subjectNoun: 'why the rising moon looks huge near the horizon',
      keySteps: [
        'Compare a horizon moon photo next to an overhead moon shot',
        'Show simple foreground depth lines and a quick thumb test viewers can try'
      ]
    },
    {
      id: 'edu-hidden-city',
      pillar: 'Storytelling / History',
      label: 'City Behind a Basement Wall',
      roughIdea: 'In 1963 a homeowner knocked down a basement wall and uncovered an ancient underground city',
      subjectNoun: 'a homeowner finding an ancient underground city behind a basement wall',
      keySteps: [
        'Open on a routine home renovation and a cool draft behind old stone',
        'Reveal carved tunnels and a simple map showing how thousands lived below'
      ]
    },
    {
      id: 'tech-budget-mic',
      pillar: 'Tech / Reviews',
      label: 'Budget Mic vs Studio Test',
      roughIdea: 'A blind voice comparison between a 40-dollar clip mic and a 400-dollar studio setup',
      subjectNoun: 'a blind audio test comparing budget and studio microphones',
      keySteps: [
        'Play both voice samples side by side before revealing which mic is which',
        'Show close-up room noise tests and share an honest recommendation'
      ]
    },
    {
      id: 'fin-sunday-check',
      pillar: 'Finance / Productivity',
      label: '15-Minute Sunday Money Check',
      roughIdea: 'A calm Sunday coffee routine to spot sneaky subscriptions without messy spreadsheets',
      subjectNoun: 'a 15-minute Sunday coffee check-in for calmer weekly spending',
      keySteps: [
        'Show why complex spreadsheets get abandoned in two weeks',
        'Walk through three simple checks: upcoming bills, subscriptions, and one weekly cap'
      ]
    },
    {
      id: 'energy-morning-light',
      pillar: 'Health & Wellness (50+)',
      label: 'Morning Light & Water Habit',
      roughIdea: 'How five minutes of morning sunlight and water before coffee supports steady energy after 50',
      subjectNoun: 'five minutes of morning light and water before coffee',
      keySteps: [
        'Open curtains for morning daylight within 20 minutes of waking',
        'Drink a glass of plain water before pairing coffee with a steady breakfast'
      ]
    },
    {
      id: 'mobility-morning-knees',
      pillar: 'Health & Wellness (50+)',
      label: 'Gentle Morning Knee & Ankle Reset',
      roughIdea: 'Three calm morning ankle and knee movements to ease early stiffness after 50',
      subjectNoun: 'three gentle morning ankle and knee movements',
      keySteps: [
        'Show slow seated ankle circles on the edge of the bed',
        'Show counter-supported knee bends alongside a simple motion diagram'
      ]
    },
    {
      id: 'custom-craft-story',
      pillar: 'Custom / Freeform',
      label: 'Behind-the-Scenes Craft Story',
      roughIdea: 'Following a maker from raw material to finished piece in 60 seconds of close-up visuals',
      subjectNoun: 'a behind-the-scenes craft story from raw material to finished work',
      keySteps: [
        'Open on raw materials and subtle workshop sound',
        'Follow hands-on shaping and reveal the finished piece in warm daylight'
      ]
    },
    {
      id: 'custom-myth-test',
      pillar: 'Custom / Freeform',
      label: 'Quick Myth vs Reality Test',
      roughIdea: 'Testing a common everyday belief side by side to see what actually works',
      subjectNoun: 'testing a popular everyday belief side by side',
      keySteps: [
        'State the common belief plainly in the first line',
        'Show a clear side-by-side test and share the practical takeaway'
      ]
    }
  ];

  const CAST_PRESETS = [
    {
      key: 'lead-host',
      label: 'Main Host / Lead',
      item: {
        name: 'Main Host / Lead Character',
        subjectType: 'Lead presenter or character',
        appearance: 'Natural everyday adult, relaxed expression, clean framing',
        wardrobe: 'Simple solid-color casual attire matched across scenes',
        voice: 'Clear, natural conversational delivery'
      }
    },
    {
      key: 'supporting',
      label: 'Supporting Person',
      item: {
        name: 'Supporting Person',
        subjectType: 'Dialogue partner or foil',
        appearance: 'Distinct look and wardrobe contrast from lead',
        wardrobe: 'Casual textured knit or everyday shirt',
        voice: 'Natural counterpoint or reaction timing'
      }
    },
    {
      key: 'hands-broll',
      label: 'Hands / Object B-Roll',
      item: {
        name: 'Hands & Detail B-Roll',
        subjectType: 'Close-up hands or object shots',
        appearance: 'Close-up hands, tools, objects, or everyday actions',
        wardrobe: 'Neutral sleeves, tidy surface',
        voice: 'Paired with voiceover or room sound'
      }
    },
    {
      key: 'diagrams',
      label: 'Diagrams / On-Screen Text',
      item: {
        name: 'Simple Diagrams & Callouts',
        subjectType: 'Visual diagram or motion text',
        appearance: 'Clean vector arrows, labels, or simple charts inside vertical safe margins',
        wardrobe: 'High-contrast text on clean light background',
        voice: 'Timed to narration beats'
      }
    },
    {
      key: 'peer-50',
      label: 'Everyday Peer (50+)',
      item: {
        name: 'Maya (Everyday Peer)',
        subjectType: 'Everyday 50+ presenter',
        appearance: 'Warm, active woman in her late 50s with natural silver-streaked hair',
        wardrobe: 'Soft sage cardigan and casual trousers',
        voice: 'Calm, unhurried conversational tone'
      }
    }
  ];

  const LOCATION_PRESETS = [
    {
      key: 'home-kitchen',
      label: 'Cozy Home / Kitchen',
      item: {
        name: 'Sunlit Home Kitchen',
        environment: 'Clean lived-in kitchen or living area with natural window light',
        lighting: 'Soft natural morning daylight',
        paletteProps: 'Warm wood, ceramic mug, clean tabletop',
        continuityNotes: 'Keep background tidy and subject centered'
      }
    },
    {
      key: 'studio-desk',
      label: 'Studio / Workspace Desk',
      item: {
        name: 'Clean Studio Desk',
        environment: 'Uncluttered modern desk setup with soft background depth',
        lighting: 'Soft diffused key light with warm accent lamp',
        paletteProps: 'Neutral desk mat, notebook or gear, clean backdrop',
        continuityNotes: 'Keep foreground crisp for vertical and widescreen framing'
      }
    },
    {
      key: 'night-street',
      label: 'City Street / Night',
      item: {
        name: 'Quiet Evening Street',
        environment: 'City sidewalk or transit stop with wet pavement reflections',
        lighting: 'Cool streetlights contrasting warm café or phone glow',
        paletteProps: 'Deep slate, amber streetlamps, dark coat',
        continuityNotes: 'Keep streetlight direction consistent across cuts'
      }
    },
    {
      key: 'outdoor-path',
      label: 'Park / Outdoor Trail',
      item: {
        name: 'Quiet Park Path',
        environment: 'Tree-lined walking path or scenic neighborhood overlook',
        lighting: 'Soft morning or golden-hour outdoor light',
        paletteProps: 'Natural greenery, stone path, comfortable walking gear',
        continuityNotes: 'Keep background uncluttered'
      }
    },
    {
      key: 'graphic-backdrop',
      label: 'Clean Graphic Backdrop',
      item: {
        name: 'Clean Diagram Backdrop',
        environment: 'Minimal light background reserved for charts, steps, and titles',
        lighting: 'Even glare-free illumination',
        paletteProps: 'Off-white background, dark slate text, blue highlight',
        continuityNotes: 'Keep labels inside vertical 9:16 safe area'
      }
    }
  ];

  const GENRE_PROFILES = {
    'Drama / Thriller / Mystery': {
      voiceOptions: [
        'Low-key grounded dramatic voice paired with natural dialogue',
        'Intimate narrative voice with deliberate pauses before twists'
      ],
      visualPresets: ['Moody cinematic lighting & shallow depth', 'Varied close-up & wide angles'],
      castIdx: [0, 1],
      locIdx: [2, 0],
      ctaPool: ['Ask viewers what clue they spotted first.']
    },
    'Comedy / Skits': {
      voiceOptions: [
        'Crisp deadpan comedic timing with quick reaction pauses',
        'Playful everyday dialogue contrasting calm logic and absurdity'
      ],
      visualPresets: ['Snappy skit angles & reaction cuts', 'Bright clean apartment / office framing'],
      castIdx: [0, 1],
      locIdx: [0, 1],
      ctaPool: ['Ask viewers to share their own version of this moment in the comments.']
    },
    'Storytelling / History': {
      voiceOptions: [
        'Clear documentary storyteller with measured pacing and vivid detail',
        'Warm narrative voice letting ambient audio breathe'
      ],
      visualPresets: ['Illustrated / archival storytelling frames', 'Clean maps & timeline callouts'],
      castIdx: [0, 2],
      locIdx: [1, 4],
      ctaPool: ['Invite viewers to suggest the next story to cover.']
    },
    'Education / Explainers': {
      voiceOptions: [
        'Clear, friendly explainer voice with simple everyday analogies',
        'Calm structured narrator synced to clean visual steps'
      ],
      visualPresets: ['Clean diagrams & callouts', 'Hands-on visual demonstrations'],
      castIdx: [0, 3],
      locIdx: [1, 4],
      ctaPool: ['Invite viewers to save this breakdown and suggest the next topic.']
    },
    'Finance / Productivity': {
      voiceOptions: [
        'Calm, practical creator tone focused on simple everyday habits',
        'Direct, hype-free narration with clean chart visuals'
      ],
      visualPresets: ['Clean data charts & callouts', 'Minimalist desk B-roll'],
      castIdx: [0, 3],
      locIdx: [1, 4],
      ctaPool: ['Remind viewers this is educational workflow info, not financial advice.']
    },
    'Tech / Reviews': {
      voiceOptions: [
        'Sharp, honest reviewer voice grounded in hands-on testing',
        'Clear conversational voice highlighting real pros and tradeoffs'
      ],
      visualPresets: ['Clean studio / product framing', 'Close-up hands & gear B-roll'],
      castIdx: [0, 2],
      locIdx: [1, 0],
      ctaPool: ['Ask viewers which option fits their setup best.']
    },
    'Lifestyle / Travel': {
      voiceOptions: [
        'Relaxed, observant voice letting ambient scenes shine',
        'Warm everyday creator sharing practical real-world tips'
      ],
      visualPresets: ['Natural daylight scenes', 'Tactile street & routine B-roll'],
      castIdx: [0, 2],
      locIdx: [3, 0],
      ctaPool: ['Invite viewers to save this for their next routine or trip.']
    },
    'Motivation / Mindset': {
      voiceOptions: [
        'Steady, grounded voiceover with thoughtful pauses and no loud hype',
        'Warm reflective storytelling built on everyday moments'
      ],
      visualPresets: ['Warm natural everyday scenes', 'Simple text callouts'],
      castIdx: [0, 2],
      locIdx: [3, 1],
      ctaPool: ['Ask viewers to share one small step they are trying today.']
    },
    'Health & Wellness (50+)': {
      voiceOptions: [
        'Warm, unhurried everyday peer voice (adults 50+) with clear pacing',
        'Calm supportive voiceover paired with simple everyday visuals'
      ],
      visualPresets: ['Everyday natural home & outdoor scenes', 'Clean educational diagrams & callouts'],
      castIdx: [4, 3],
      locIdx: [0, 3],
      ctaPool: ['Remind viewers to check with a qualified healthcare professional for personal medical questions or pain.']
    }
  };

  function toSafeSlug(input, fallback = 'video-pack') {
    const slug = String(input || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
    return slug || fallback;
  }

  function toMidSentencePhrase(phrase) {
    const clean = String(phrase || '').trim();
    if (!clean) return '';
    if (/^(I\b|[A-Z]{2,}\b)/.test(clean)) return clean;
    return clean.charAt(0).toLowerCase() + clean.slice(1);
  }

  function cleanUserIdea(raw, guardrailsOn) {
    let text = String(raw || '').trim();
    if (!text) return '';
    if (guardrailsOn) {
      text = text.replace(/\b(dr\.?|doctor|physician|clinician)\s+/gi, '');
    }
    return text.replace(/\s{2,}/g, ' ').trim();
  }

  function distributeShots(sceneCount, shotCount, totalSec, maxClipSeconds) {
    const scenes = Math.max(1, Math.min(30, Number(sceneCount) || 4));
    const maxClip = clampMaxClipSeconds(maxClipSeconds);
    const minClips = totalSec ? Math.max(1, Math.ceil(Number(totalSec) / maxClip)) : 1;
    const totalShots = Math.max(scenes, minClips, Math.min(300, Number(shotCount) || scenes * 3));
    const base = Math.floor(totalShots / scenes);
    const remainder = totalShots % scenes;
    const allocations = [];
    let cursor = 1;
    for (let i = 0; i < scenes; i += 1) {
      const count = base + (i < remainder ? 1 : 0);
      const start = cursor;
      const end = cursor + count - 1;
      allocations.push({ sceneIndex: i + 1, count, start, end });
      cursor = end + 1;
    }
    return { scenes, totalShots, allocations };
  }

  function resolveEffectiveNiche(state) {
    const custom = String(state.customTopicPillar || '').trim();
    if (custom) return custom;
    return state.topicPillar || 'Education / Explainers';
  }

  function buildHook(hookStyleText, subjectPhrase, nicheLabel, variationIndex) {
    const style = hookStyleText || 'Relatable everyday moment';
    const v = variationIndex % 2;

    if (style.includes('Dramatic') || style.includes('tension')) {
      return v === 0
        ? `Open mid-action on ${subjectPhrase} with quiet tension in the first 3 seconds.`
        : `Start with one close sensory detail tied to ${subjectPhrase} before revealing the full scene.`;
    }
    if (style.includes('comed')) {
      return v === 0
        ? `Start deadpan as if everything is normal, two seconds before ${subjectPhrase} goes sideways.`
        : `Set up a tiny everyday goal, then collide immediately with ${subjectPhrase}.`;
    }
    if (style.includes('twist') || style.includes('question')) {
      return v === 0
        ? `What happens when you look closely at what really drives ${subjectPhrase}?`
        : `Here is one surprising detail about ${subjectPhrase} that most people miss.`;
    }
    if (style.includes('Myth') || style.includes('myth')) {
      return v === 0
        ? `Common habit vs reality: testing ${subjectPhrase} clearly in seconds.`
        : `Most approaches to ${subjectPhrase} overcomplicate the basics; here is what holds up.`;
    }
    if (style.includes('step')) {
      return v === 0
        ? `Walk cleanly through ${subjectPhrase} in clear, bite-sized visual steps.`
        : `A simple, practical breakdown of ${subjectPhrase} from start to finish.`;
    }
    if (style !== 'Relatable everyday moment' && style !== 'Custom hook style') {
      return `[${style}] Open immediately on ${subjectPhrase} for ${nicheLabel}.`;
    }
    return v === 0
      ? `Open on an everyday relatable moment centered on ${subjectPhrase}.`
      : `Begin where curiosity naturally starts around ${subjectPhrase} with clear visual contrast.`;
  }

  function buildTitle(subjectPhrase, matchedIdea, nicheLabel, variationIndex) {
    if (matchedIdea && variationIndex % 3 === 0) {
      return matchedIdea.label;
    }
    const capTopic = subjectPhrase.charAt(0).toUpperCase() + subjectPhrase.slice(1);
    const shortTopic = capTopic.length > 60 ? `${capTopic.slice(0, 57).trim()}...` : capTopic;
    const templates = [
      shortTopic,
      `${nicheLabel}: ${shortTopic}`,
      `Inside ${toMidSentencePhrase(shortTopic)}`
    ];
    return templates[variationIndex % templates.length];
  }

  function buildDynamicGenreProfile(nicheLabel, state) {
    const joined = `${nicheLabel} ${state.roughIdea || ''}`.toLowerCase();
    if (/sci-fi|cyberpunk|mystery|horror|thriller|crime|noir|drama/.test(joined)) return GENRE_PROFILES['Drama / Thriller / Mystery'];
    if (/comedy|funny|skit|parody|satire/.test(joined)) return GENRE_PROFILES['Comedy / Skits'];
    if (/history|documentary|true story|biography/.test(joined)) return GENRE_PROFILES['Storytelling / History'];
    if (/finance|money|budget|invest|business/.test(joined)) return GENRE_PROFILES['Finance / Productivity'];
    if (/tech|camera|software|app|gadget|review|gaming/.test(joined)) return GENRE_PROFILES['Tech / Reviews'];
    if (/travel|cook|food|vlog|city|craft|lifestyle/.test(joined)) return GENRE_PROFILES['Lifestyle / Travel'];
    if (/health|wellness|mobility|sleep|energy|50\+/.test(joined)) return GENRE_PROFILES['Health & Wellness (50+)'];
    return {
      voiceOptions: [
        `Clear, natural voice suited to ${nicheLabel}`,
        `Steady conversational storytelling for ${nicheLabel}`
      ],
      visualPresets: ['Varied wide & close-up angles', 'Clean motion graphics & callouts'],
      castIdx: [0, 2],
      locIdx: [0, 1],
      ctaPool: [`Invite viewers to share their thoughts on ${toMidSentencePhrase(nicheLabel)} below.`]
    };
  }

  function stripUgcBuzzwords(raw) {
    return String(raw || '')
      .replace(/\b(cinematic|8k|4k\s*ultra|hyper-?realistic|photorealistic|studio[- ]grade|masterpiece|game[- ]changer|revolutionary|miracle)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  const DURATION_PRESETS = {
    '30-sec': { mainLength: '30 secs', targetDurationSeconds: 30, shortLength: '30 secs', sceneCount: '2', shotCount: '6' },
    '45-sec': { mainLength: '45 secs', targetDurationSeconds: 45, shortLength: '45 secs', sceneCount: '3', shotCount: '9' },
    '60-sec': { mainLength: '60 secs', targetDurationSeconds: 60, shortLength: '60 secs', sceneCount: '3', shotCount: '12' },
    '2-min': { mainLength: '2 mins', targetDurationSeconds: 120, shortLength: '45 secs', sceneCount: '4', shotCount: '20' },
    '3-min': { mainLength: '3 mins', targetDurationSeconds: 180, shortLength: '45 secs', sceneCount: '4', shotCount: '30' },
    '5-min': { mainLength: '5 mins', targetDurationSeconds: 300, shortLength: '60 secs', sceneCount: '6', shotCount: '50' }
  };

  function clampMaxClipSeconds(val) {
    const n = Math.round(Number(val));
    if (!Number.isFinite(n) || n <= 0) return 15;
    return Math.max(2, Math.min(60, n));
  }

  function formatClipBreakdown(durations) {
    if (!Array.isArray(durations) || !durations.length) return '';
    const counts = new Map();
    durations.forEach((d) => {
      counts.set(d, (counts.get(d) || 0) + 1);
    });
    const parts = Array.from(counts.entries()).map(([sec, cnt]) => `${cnt} x ${sec}s`);
    const sum = Math.round(durations.reduce((acc, d) => acc + d, 0) * 100) / 100;
    return `${parts.join(' + ')} = ${sum}s`;
  }

  function computeClipPlan(mainLengthText, sceneCount, shotCount, maxClipSeconds) {
    const totalSeconds = parseDurationSeconds(mainLengthText, sceneCount, shotCount);
    const maxClip = clampMaxClipSeconds(maxClipSeconds);
    const minClipsNeeded = Math.max(1, Math.ceil(totalSeconds / maxClip));
    const scenes = Math.max(1, Math.min(30, Number(sceneCount) || 4));
    const requestedShots = Math.max(1, Number(shotCount) || minClipsNeeded);
    const safeClipCount = Math.min(300, Math.max(scenes, requestedShots, minClipsNeeded));
    const durations = distributeShotDurations(totalSeconds, safeClipCount);
    const minDur = Math.min(...durations);
    const maxDur = Math.max(...durations);
    const rangeLabel = minDur === maxDur ? `${minDur}s/clip` : `${minDur}-${maxDur}s/clip`;
    return {
      totalSeconds,
      maxClipSeconds: maxClip,
      minClipsNeeded,
      scenes,
      clipCount: safeClipCount,
      durations,
      minClipDuration: minDur,
      maxClipDuration: maxDur,
      rangeLabel,
      breakdown: formatClipBreakdown(durations)
    };
  }

  function parseDurationSeconds(mainLengthText, sceneCount, shotCount) {
    const raw = String(mainLengthText || '').trim().toLowerCase();
    if (raw) {
      // Match MM:SS or H:MM:SS (e.g. "1:30", "0:45", "02:15")
      const colonMatch = raw.match(/^\s*(\d+)\s*:\s*(\d{1,2})(?:\s*:\s*(\d{1,2}))?\s*$/);
      if (colonMatch) {
        if (colonMatch[3] !== undefined) {
          return Math.max(5, Number(colonMatch[1]) * 3600 + Number(colonMatch[2]) * 60 + Number(colonMatch[3]));
        }
        return Math.max(5, Number(colonMatch[1]) * 60 + Number(colonMatch[2]));
      }
      // Match combined minutes + seconds (e.g. "1 min 30 sec", "2m 15s")
      const comboMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|m)\b[\s,]*(\d+(?:\.\d+)?)\s*(?:seconds?|secs?|s)?\b/);
      if (comboMatch) {
        return Math.max(5, Math.round(Number(comboMatch[1]) * 60 + Number(comboMatch[2])));
      }
      // Match minute values or ranges (e.g. "2 mins", "2-3 min", "1.5m")
      const minMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(?:minutes?|mins?|m)\b/);
      if (minMatch) {
        const a = Number(minMatch[1]);
        const b = minMatch[2] ? Number(minMatch[2]) : a;
        return Math.max(10, Math.round(((a + b) / 2) * 60));
      }
      // Match second values or ranges (e.g. "30 secs", "45s", "30-45 sec")
      const secMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(?:seconds?|secs?|s)\b/);
      if (secMatch) {
        const a = Number(secMatch[1]);
        const b = secMatch[2] ? Number(secMatch[2]) : a;
        return Math.max(5, Math.round((a + b) / 2));
      }
      // Match bare number as seconds (e.g. "90")
      const bareMatch = raw.match(/^\s*(\d+(?:\.\d+)?)\s*$/);
      if (bareMatch) {
        return Math.max(5, Math.round(Number(bareMatch[1])));
      }
    }
    const fallbackShots = Math.max(3, Number(shotCount) || (Number(sceneCount) || 3) * 3);
    return fallbackShots * 5;
  }

  function parseApproximateSeconds(mainLengthText, sceneCount, shotCount) {
    return parseDurationSeconds(mainLengthText, sceneCount, shotCount);
  }

  function distributeShotDurations(totalSec, shotCount) {
    const n = Math.max(1, Number(shotCount) || 1);
    const target = Math.max(1, Math.round(Number(totalSec) || n * 5));
    if (target >= n) {
      const base = Math.floor(target / n);
      const rem = target % n;
      const out = [];
      for (let i = 0; i < n; i += 1) {
        out.push(base + (i < rem ? 1 : 0));
      }
      return out;
    }
    const perShot = Number((target / n).toFixed(2));
    return Array.from({ length: n }, () => perShot);
  }

  function generateUgcOutline(state, variationIndex = 0) {
    const maxClipSec = clampMaxClipSeconds(state.maxClipSeconds);
    const rawTotalSec = parseDurationSeconds(state.mainLength, state.sceneCount, state.shotCount);
    const { scenes, totalShots, allocations } = distributeShots(state.sceneCount, state.shotCount, rawTotalSec, maxClipSec);
    const clipPlan = computeClipPlan(state.mainLength, scenes, totalShots, maxClipSec);
    const totalSec = clipPlan.totalSeconds;
    const secPerShot = Math.max(2, Math.min(maxClipSec, Math.round(totalSec / totalShots)));
    const wordsPerShot = secPerShot * 3;
    const totalWordBudget = totalSec * 3;

    const suppliedProduct = stripUgcBuzzwords(state.ugcProduct || '');
    const suppliedAudience = stripUgcBuzzwords(state.ugcAudience || '');
    const suppliedProblem = stripUgcBuzzwords(state.ugcProblemMoment || '');
    const suppliedVisualSource = String(state.ugcVisualSource || 'Product in hand').trim();
    const suppliedVisualNotes = stripUgcBuzzwords(state.ugcVisualNotes || '');
    const roughIdeaClean = stripUgcBuzzwords(cleanUserIdea(state.roughIdea, false) || cleanUserIdea(state.coreConcept, false));

    const productLabel = suppliedProduct || roughIdeaClean || '[Add your real product and what it does in Step 1]';
    const audienceLabel = suppliedAudience || 'everyday people dealing with this routine';
    const problemLabel = suppliedProblem || 'that frustrating everyday moment you need a simpler option';
    const productShort = productLabel.length > 72 ? `${productLabel.slice(0, 69).trim()}...` : productLabel;

    const ugcLocations = [
      {
        name: 'Everyday Window Light Spot',
        environment: 'Lived-in home room, desk, or kitchen counter with ordinary daylight',
        lighting: 'Natural window light only (phone camera auto-exposure)',
        paletteProps: 'Neutral everyday items and uncluttered background',
        continuityNotes: 'Keep phone propped or handheld at eye level inside 9:16 safe zones'
      }
    ];

    if (suppliedVisualSource === 'Product in hand') {
      ugcLocations.push({
        name: 'Close-Up Table or Counter Surface',
        environment: 'Clean everyday table surface where the product is actually used',
        lighting: 'Soft daytime indoor window light',
        paletteProps: suppliedVisualNotes ? suppliedVisualNotes : 'Real physical product only, no invented props',
        continuityNotes: 'Keep labels and product shape consistent across cuts'
      });
    } else if (suppliedVisualSource === 'Real screen recording / app view') {
      ugcLocations.push({
        name: 'Real Screen Capture Overlay Frame',
        environment: 'Screen-share cutaway displaying actual user-supplied app/screen video',
        lighting: 'Clean readable screen capture (no AI-generated fake app text)',
        paletteProps: suppliedVisualNotes ? suppliedVisualNotes : 'Actual recorded screen view inside vertical safe area',
        continuityNotes: 'Pair creator audio seamlessly over the real screen capture'
      });
    }

    const ugcCast = [
      {
        name: 'UGC Creator (Phone Voice-Note)',
        subjectType: 'Handheld phone presenter',
        appearance: `Everyday adult relatable to ${audienceLabel}; natural expression, casual framing`,
        wardrobe: 'Ordinary comfortable home or daytime clothing',
        voice: 'Voice-note cadence (~3 spoken words/sec), natural contractions, zero announcer hype'
      }
    ];

    if (suppliedVisualSource === 'Product in hand') {
      ugcCast.push({
        name: 'Product In-Hand & Hands B-Roll',
        subjectType: 'Close-up hands or object shots',
        appearance: `Hands naturally holding or using ${productShort}${suppliedVisualNotes ? ` (${suppliedVisualNotes})` : ''}`,
        wardrobe: 'Casual sleeves in natural indoor light',
        voice: 'Voiceover continues at ~3 spoken words/sec'
      });
    } else if (suppliedVisualSource === 'Real screen recording / app view') {
      ugcCast.push({
        name: 'Real Screen / App Recording Slot',
        subjectType: 'Real screen capture B-roll',
        appearance: `Actual screen recording or app view${suppliedVisualNotes ? ` (${suppliedVisualNotes})` : ''} supplied by user`,
        wardrobe: 'Framed inside center vertical safe margins',
        voice: 'Creator voice-note narrates only real visible steps'
      });
    } else if (suppliedVisualSource === 'Custom visual source' && suppliedVisualNotes) {
      ugcCast.push({
        name: 'Custom On-Screen Visual',
        subjectType: 'User-supplied visual detail',
        appearance: suppliedVisualNotes,
        wardrobe: 'Grounded natural framing',
        voice: 'Creator voice-note explains factual steps only'
      });
    }

    const titleTemplates = [
      `UGC Voice Note: ${suppliedProduct ? productShort : 'Honest Everyday Take'}`,
      `Why I Tried ${suppliedProduct ? productShort : 'This'} For ${toMidSentencePhrase(audienceLabel).slice(0, 32)}`,
      `Phone Check-In: ${toMidSentencePhrase(problemLabel).slice(0, 44)}`
    ];
    const title = stripUgcBuzzwords(titleTemplates[variationIndex % titleTemplates.length]);

    const hookVariants = [
      `Voice-note opener (~${wordsPerShot * 2} words): "If you are ${toMidSentencePhrase(audienceLabel)} and you know that moment of ${toMidSentencePhrase(problemLabel)}, give me ${totalSec} seconds."`,
      `Voice-note opener (~${wordsPerShot * 2} words): "Honestly, whenever ${toMidSentencePhrase(problemLabel)} hits, here is what actually helped me deal with it cleanly."`,
      `Voice-note opener (~${wordsPerShot * 2} words): "Quick note for ${toMidSentencePhrase(audienceLabel)} dealing with ${toMidSentencePhrase(problemLabel)} today."`
    ];
    const openingHook = stripUgcBuzzwords(hookVariants[variationIndex % hookVariants.length]);

    const visualDirectionByMode = {
      'Product in hand': `hold and demonstrate the real item in hand${suppliedVisualNotes ? ` (${suppliedVisualNotes})` : ''}`,
      'Real screen recording / app view': `cut to your real screen recording/app view${suppliedVisualNotes ? ` (${suppliedVisualNotes})` : ''} — never ask AI to invent app UI`,
      'Nothing (talking to camera)': 'keep it strictly talking to the phone camera with zero invented props or overlays',
      'Custom visual source': suppliedVisualNotes || 'show your real supplied visual on screen cleanly'
    };
    const visualCue = visualDirectionByMode[suppliedVisualSource] || visualDirectionByMode['Product in hand'];

    const sceneLines = allocations.map((alloc, idx) => {
      const shotLabel = alloc.start === alloc.end ? `Shot ${alloc.start}` : `Shots ${alloc.start}-${alloc.end}`;
      const sceneDurs = clipPlan.durations.slice(alloc.start - 1, alloc.end);
      const sceneSec = Math.round(sceneDurs.reduce((a, b) => a + b, 0) * 100) / 100;
      const minClip = Math.min(...sceneDurs);
      const maxClip = Math.max(...sceneDurs);
      const clipLabel = minClip === maxClip ? `${minClip}s/clip` : `${minClip}-${maxClip}s/clip`;
      const sceneWords = Math.round(sceneSec * 3);
      const meta = `${shotLabel}, ~${sceneSec}s @ ${clipLabel} <= ${maxClipSec}s max | ~${sceneWords} spoken words`;

      if (idx === 0) {
        return `Scene ${alloc.sceneIndex} (${meta}): Casual phone hook naming ${toMidSentencePhrase(audienceLabel)} at the moment of ${toMidSentencePhrase(problemLabel)}.`;
      }
      if (idx === scenes - 1) {
        return `Scene ${alloc.sceneIndex} (${meta}): Low-pressure close summarizing ${productShort} using only supplied facts—zero invented stats or fake reviews.`;
      }
      if (idx === 1) {
        return `Scene ${alloc.sceneIndex} (${meta}): Bridge from ${toMidSentencePhrase(problemLabel)} into what ${productShort} actually does in plain voice-note language.`;
      }
      return `Scene ${alloc.sceneIndex} (${meta}): On-screen proof beat (${visualCue}) paced cleanly at ~3 spoken words/sec.`;
    });

    const outlineNotes = stripUgcBuzzwords(sceneLines.join('\n'));
    const closingCtaVariants = [
      'No pressure—check it out only if it actually fits how your day runs.',
      'Ask viewers if they run into this same everyday moment in their routine.',
      'Simple factual reminder of where viewers can look closer—no invented urgency or claims.'
    ];
    const closingCta = closingCtaVariants[variationIndex % closingCtaVariants.length];

    const visualPresets = ['Handheld phone-camera framing', 'Natural everyday window light'];
    if (suppliedVisualSource === 'Real screen recording / app view') {
      visualPresets.push('Real screen recording / app B-roll');
    }

    const activePlatforms = Array.isArray(state.platforms) ? [...state.platforms] : [];
    if (state.customPlatform && String(state.customPlatform).trim()) {
      activePlatforms.push(String(state.customPlatform).trim());
    }
    const platformsSummary = activePlatforms.length ? activePlatforms.join(', ') : 'YouTube, Instagram, Facebook, and TikTok';
    const ratioSummary = [state.primaryAspectRatio, state.customAspectRatio].filter((v) => String(v || '').trim()).join(' | ') || '9:16 / 16:9';

    const coreConcept = stripUgcBuzzwords(
      `AI UGC ad for ${audienceLabel} addressing ${toMidSentencePhrase(problemLabel)} around ${productShort}. On screen: ${suppliedVisualSource}${suppliedVisualNotes ? ` (${suppliedVisualNotes})` : ''}. Voice-note pacing (~3 words/sec), facts only, zero invented stats/reviews, zero buzzwords.`
    );

    const flowNotes = [
      `AI UGC Ad Producer mode: ${scenes} scenes / ${totalShots} shots (~${totalSec}s, ~${totalWordBudget} spoken words at ~3 words/sec) for ${ratioSummary}.`,
      'Speak naturally like a voice note; use ONLY user-supplied facts with zero invented stats, results, reviews, or buzzwords.',
      suppliedVisualSource === 'Real screen recording / app view'
        ? 'Generate creator phone clips in Google Flow; keep screen-recording slots open for real provided app footage.'
        : 'Generate natural handheld phone-camera scenes one scene at a time in Google Flow and pause to report credit usage.',
      'Skip existing clips in clips/ without altering original files.',
      'Edit copies only inside work/ using word timings and full QA checks before export.'
    ].join('\n');

    const voiceDeliveryNotes = allocations
      .map((alloc, idx) => {
        if (idx === 0) {
          return `Scene ${alloc.sceneIndex}: Start candidly mid-thought with natural curiosity, then leave a ~0.5s beat after the hook.`;
        }
        if (idx === scenes - 1) {
          return `Scene ${alloc.sceneIndex}: Ease into a grounded, low-pressure close at ~3 spoken words/sec with zero sales hype.`;
        }
        return `Scene ${alloc.sceneIndex}: Keep single-take voice-note flow (~3 spoken words/sec) synced directly to what is on screen.`;
      })
      .join('\n');

    return {
      title,
      packSlug: toSafeSlug(title),
      coreConcept,
      openingHook,
      outlineNotes,
      closingCta,
      voiceStyle: 'Direct, natural phone-camera voice with everyday warmth and zero announcer polish',
      voicePace: `Natural voice-note cadence (~3 spoken words/sec; ~${wordsPerShot} words per ${secPerShot}s shot)`,
      voiceEmotion: 'Candid and unscripted, like talking to a friend',
      voiceAccentNotes: 'Close-mic natural phone speech with everyday contractions and slight conversational pauses',
      voiceDeliveryNotes,
      visualPresets,
      visualVarietyPlan: `Natural handheld phone framing and everyday window light; on screen: ${visualCue}.`,
      disclosureNotes: 'Enable YouTube altered/synthetic content and Meta AI info disclosures where realistic AI presenters or voices are used.',
      customRules: String(state.customRules || '').trim(),
      cast: ugcCast,
      locations: ugcLocations,
      flowNotes,
      platformFormattingNotes: `UGC safe framing for ${platformsSummary}: keep creator face, hands/product, and captions inside 9:16 center safe area.`,
      captionTimingNotes: 'Keep spoken lines synced to crisp 2-4 word caption chunks inside the center safe zone; place any short title callout in the opening 2 seconds.',
      targetDurationSeconds: totalSec,
      maxClipSeconds: maxClipSec,
      minClipCount: clipPlan.minClipsNeeded,
      clipDurationBreakdown: clipPlan.breakdown,
      shotCount: String(clipPlan.clipCount),
      pacingNotes: `UGC voice-note pacing: ${totalSec}s target (${clipPlan.clipCount} flexible clips averaging ${clipPlan.rangeLabel}, <= ${maxClipSec}s ceiling per clip; ~3 spoken words/sec; ~${totalWordBudget} total words).`,
      shotFramingRules: 'Use punchy opening cuts (1.5-2.5s), vary handheld shot sizes/angles across beats, allow a calmer ending beat, and trim clips before morphing drift.',
      visualMedium: 'Natural handheld phone camera footage (everyday realism)',
      visualColorLighting: 'Soft natural window light, true-to-life skin and object color, and clean frames free of artificial filters, text, or watermarks.',
      sfxMusicBalance: 'Keep voice-note speech forward and clear; use minimal natural room tone unless background music is provided.',
      characterRefLock: 'Lock presenter appearance and product packaging details against saved reference frames across every cut.',
      recurringContinuityNotes: 'Keep room background, clothing, props, and product label orientation consistent across all shots.',
      clipAudioMode: 'With audio (dialogue / ambient SFX)',
      sceneTransitionNotes: 'Cut cleanly on natural breath pauses between beats for an authentic single-creator flow.',
      oneMovePerShotRule: true,
      selectedCameraMovements: ['shot-23', 'shot-08', 'shot-01'],
      cameraMovementNotes: formatCameraMovementsSummary(['shot-23', 'shot-08', 'shot-01']),
      ...(state && CARTOON_STYLE_PRESETS[state.cartoonStylePreset] && CARTOON_STYLE_PRESETS[state.cartoonStylePreset].fields
        ? CARTOON_STYLE_PRESETS[state.cartoonStylePreset].fields
        : {})
    };
  }

  function generatePackOutline(state, variationIndex = 0) {
    if (state && (state.projectType === 'AI UGC Ad Producer' || state.ugcMode === true)) {
      return generateUgcOutline(state, variationIndex);
    }
    const activeGuardrails = Array.isArray(state.channelGuardrails) && state.channelGuardrails.length
      ? state.channelGuardrails
      : (state.wellnessGuardrails === true ? ['Health & Wellness'] : ['General Creator / Storytelling']);
    const isHealth = activeGuardrails.includes('Health & Wellness') || state.topicPillar === 'Health & Wellness (50+)';
    const isFinance = activeGuardrails.includes('Finance / Business');
    const isProduct = activeGuardrails.includes('Product / UGC Ad');
    const isEdu = activeGuardrails.includes('Education / Explainer');
    const nicheLabel = resolveEffectiveNiche(state);
    const rawIdea = cleanUserIdea(state.roughIdea, isHealth) || cleanUserIdea(state.coreConcept, isHealth);

    const matchedIdea = TOPIC_IDEAS.find((item) => item.id === state.selectedTopicId)
      || (!rawIdea ? TOPIC_IDEAS.find((item) => item.pillar === state.topicPillar) : null)
      || null;

    const isPresetMatch = Boolean(matchedIdea && (!rawIdea || rawIdea === cleanUserIdea(matchedIdea.roughIdea, isHealth)));
    const subjectPhrase = isPresetMatch
      ? matchedIdea.subjectNoun
      : toMidSentencePhrase(rawIdea || `${nicheLabel} story concept`);
    const activeMatch = isPresetMatch ? matchedIdea : null;

    const profile = GENRE_PROFILES[state.topicPillar] || buildDynamicGenreProfile(nicheLabel, state);
    const steps = isPresetMatch
      ? matchedIdea.keySteps
      : [
          `Set up ${subjectPhrase} clearly with strong visual context`,
          `Show the main turning point or demonstration around ${subjectPhrase}`
        ];

    const maxClipSec = clampMaxClipSeconds(state.maxClipSeconds);
    const rawExactSec = parseDurationSeconds(state.mainLength, state.sceneCount, state.shotCount);
    const { scenes, totalShots, allocations } = distributeShots(state.sceneCount, state.shotCount, rawExactSec, maxClipSec);
    const clipPlan = computeClipPlan(state.mainLength, scenes, totalShots, maxClipSec);

    // Keep auto-filled cast & locations concise: 2 main items max
    const castShift = variationIndex % profile.castIdx.length;
    const cast = [0, 1].map((offset) => {
      const idx = profile.castIdx[(castShift + offset) % profile.castIdx.length];
      return { ...CAST_PRESETS[idx].item };
    });

    const locShift = variationIndex % profile.locIdx.length;
    const locations = [0, 1].map((offset) => {
      const idx = profile.locIdx[(locShift + offset) % profile.locIdx.length];
      return { ...LOCATION_PRESETS[idx].item };
    });

    const hookInput = String(state.customHookStyle || '').trim() || state.hookStyle;
    const title = buildTitle(subjectPhrase, activeMatch, nicheLabel, variationIndex);
    const openingHook = buildHook(hookInput, subjectPhrase, nicheLabel, variationIndex);

    const guardrailNotes = [];
    if (isHealth) guardrailNotes.push('no fake clinician personas');
    if (isFinance) guardrailNotes.push('no guaranteed-return claims');
    if (isProduct) guardrailNotes.push('authentic product framing without invented stats');
    if (isEdu) guardrailNotes.push('accurate facts and clear visuals');

    const coreConcept = guardrailNotes.length
      ? `A ${nicheLabel} video about ${subjectPhrase} (${guardrailNotes.join(', ')}).`
      : `A ${nicheLabel} video built around ${subjectPhrase}.`;

    const sceneLines = allocations.map((alloc, idx) => {
      const shotLabel = alloc.start === alloc.end ? `Shot ${alloc.start}` : `Shots ${alloc.start}-${alloc.end}`;
      const sceneDurs = clipPlan.durations.slice(alloc.start - 1, alloc.end);
      const sceneSec = Math.round(sceneDurs.reduce((a, b) => a + b, 0) * 100) / 100;
      const minClip = Math.min(...sceneDurs);
      const maxClip = Math.max(...sceneDurs);
      const clipLabel = minClip === maxClip ? `${minClip}s/clip` : `${minClip}-${maxClip}s/clip`;
      const locObj = locations.length ? locations[idx % locations.length] : null;
      const locName = locObj && typeof locObj.name === 'string' ? locObj.name.trim() : '';
      const metaParts = [shotLabel, `~${sceneSec}s @ ${clipLabel} <= ${maxClipSec}s max`];
      if (locName) metaParts.push(locName);
      const sceneMeta = metaParts.join(', ');

      if (idx === 0) {
        return `Scene ${alloc.sceneIndex} (${sceneMeta}): Opening hook showing ${subjectPhrase} (${nicheLabel}).`;
      }
      if (idx === scenes - 1) {
        return `Scene ${alloc.sceneIndex} (${sceneMeta}): Payoff and closing takeaway for ${subjectPhrase}.`;
      }
      const stepText = steps[(idx - 1) % steps.length];
      return `Scene ${alloc.sceneIndex} (${sceneMeta}): ${stepText}.`;
    });

    const outlineNotes = sceneLines.join('\n');
    const closingCta = profile.ctaPool[variationIndex % profile.ctaPool.length];
    const voiceStyle = profile.voiceOptions[variationIndex % profile.voiceOptions.length];
    const visualPresets = [...profile.visualPresets];
    const locationNames = locations
      .map((l) => (l && typeof l.name === 'string' ? l.name.trim() : ''))
      .filter(Boolean);
    const locationClause = locationNames.length ? ` across ${locationNames.join(', ')}` : '';
    const visualVarietyPlan = `Vary shots${locationClause} with ${visualPresets.join(' and ')}.`;

    const disclosureNotes = 'Enable YouTube altered/synthetic content and Meta AI info disclosures where realistic AI visuals or voices are used.';
    const customRules = String(state.customRules || '').trim();

    const activePlatforms = Array.isArray(state.platforms) ? [...state.platforms] : [];
    if (state.customPlatform && String(state.customPlatform).trim()) {
      activePlatforms.push(String(state.customPlatform).trim());
    }
    const platformsSummary = activePlatforms.length ? activePlatforms.join(', ') : 'YouTube, Instagram, Facebook, and TikTok';
    const ratioSummary = [state.primaryAspectRatio, state.customAspectRatio].filter((v) => String(v || '').trim()).join(' | ') || '16:9 / 9:16';

    const flowNotes = [
      `Target: ${scenes} scenes / ${totalShots} shots (${ratioSummary}).`,
      'Generate one scene at a time in Google Flow and pause to report credit usage.',
      'Match target aspect ratio and attach cast/location references per shot.',
      'Skip existing clips in clips/ without altering original files.',
      'Edit copies only inside work/ and run full audio/video checks before export.'
    ].join('\n');

    const platformFormattingNotes = `Formatting for ${platformsSummary}: keep subjects centered for 9:16 safe margins and captions readable.`;
    const exactSeconds = clipPlan.totalSeconds;
    const pacingNotes = `Target ${state.mainLength || '2 mins'} (${exactSeconds}s exact runtime target across ${scenes} scenes and ${clipPlan.clipCount} flexible clips averaging ${clipPlan.rangeLabel}, <= ${maxClipSec}s ceiling per clip).`;

    const voicePace = (state.topicPillar === 'Comedy / Skits')
      ? 'Crisp, upbeat pacing (~2.8-3 spoken words/sec) with clean beat pauses'
      : (state.topicPillar === 'Drama / Thriller / Mystery' || state.topicPillar === 'Storytelling / History'
        ? 'Measured narrative pacing (~2-2.3 spoken words/sec) with breathing room'
        : 'Natural conversational speed (~2.5 spoken words/sec)');
    const voiceEmotion = (state.topicPillar === 'Comedy / Skits')
      ? 'Lighthearted, deadpan, or playfully expressive'
      : (state.topicPillar === 'Drama / Thriller / Mystery'
        ? 'Grounded, observant, with quiet narrative tension'
        : 'Warm, curious, and steady');
    const voiceAccentNotes = 'Clear neutral diction with natural everyday phrasing';
    const voiceDeliveryNotes = allocations
      .map((alloc, idx) => {
        if (idx === 0) return `Scene ${alloc.sceneIndex}: Deliver opening hook cleanly in the first 3-5 seconds with clear articulation.`;
        if (idx === scenes - 1) return `Scene ${alloc.sceneIndex}: Slow slightly on the final takeaway so closing thought lands cleanly.`;
        return `Scene ${alloc.sceneIndex}: Maintain steady conversational flow across cuts.`;
      })
      .join('\n');

    const defaultCameraIds = (state.topicPillar === 'Comedy / Skits')
      ? ['shot-01', 'shot-06', 'shot-03']
      : (state.topicPillar === 'Drama / Thriller / Mystery' || state.topicPillar === 'Storytelling / History'
        ? ['shot-08', 'shot-14', 'shot-04']
        : ['shot-08', 'shot-02', 'shot-01']);

    const formulaObj = state && REFERENCE_VIDEO_FORMULAS[state.referenceVideoFormula] && REFERENCE_VIDEO_FORMULAS[state.referenceVideoFormula].fields
      ? REFERENCE_VIDEO_FORMULAS[state.referenceVideoFormula]
      : null;

    return {
      title,
      packSlug: toSafeSlug(title),
      coreConcept,
      openingHook,
      outlineNotes,
      closingCta,
      voiceStyle,
      voicePace,
      voiceEmotion,
      voiceAccentNotes,
      voiceDeliveryNotes,
      visualPresets,
      visualVarietyPlan,
      disclosureNotes,
      customRules,
      cast,
      locations,
      flowNotes,
      platformFormattingNotes,
      captionTimingNotes: 'Sync spoken lines to 2-4 word readable caption chunks and brief title callouts inside safe margins.',
      targetDurationSeconds: exactSeconds,
      maxClipSeconds: maxClipSec,
      minClipCount: clipPlan.minClipsNeeded,
      clipDurationBreakdown: clipPlan.breakdown,
      shotCount: String(clipPlan.clipCount),
      pacingNotes,
      shotFramingRules: 'Open with fast 1.5-2.5s cuts, vary shot sizes and camera angles between cuts, hold a longer ending beat, and trim tails before morphing drift.',
      visualMedium: 'Clean grounded visual medium matched to the genre and target format',
      visualColorLighting: 'Consistent palette, line/detail clarity, lighting direction, and shadows across cuts; zero baked-in text, watermarks, or morphing drift.',
      sfxMusicBalance: 'Keep dialogue and voiceover cleanly forward; tuck SFX accents and underscore underneath so speech stays clear.',
      characterRefLock: 'Lock cast appearance and key subject proportions using saved reference sheets before rendering video.',
      recurringContinuityNotes: 'Maintain consistent props, vehicles, signage, and location geometry from scene to scene.',
      clipAudioMode: 'With audio (dialogue / ambient SFX)',
      sceneTransitionNotes: 'Use clean audio-led straight cuts or brief visual bridges matching each scene shift.',
      oneMovePerShotRule: true,
      selectedCameraMovements: defaultCameraIds,
      cameraMovementNotes: formatCameraMovementsSummary(defaultCameraIds),
      ...(formulaObj ? formulaObj.fields : {}),
      ...(state && CARTOON_STYLE_PRESETS[state.cartoonStylePreset] && CARTOON_STYLE_PRESETS[state.cartoonStylePreset].fields
        ? CARTOON_STYLE_PRESETS[state.cartoonStylePreset].fields
        : {})
    };
  }

  const exportedApi = {
    CHANNEL_GUARDRAIL_PRESETS,
    CARTOON_STYLE_PRESETS,
    REFERENCE_VIDEO_FORMULAS,
    stripHexCodes,
    buildVerbatimAnchor,
    buildFourPanelTurnaroundPrompt,
    buildEmptySetLocationPrompt,
    ONE_MOVE_PER_SHOT_RULE,
    CAMERA_MOVEMENT_CATEGORIES,
    CAMERA_MOVEMENTS,
    formatCameraPresetLine,
    formatCameraMovementsSummary,
    TOPIC_PILLARS,
    TOPIC_IDEAS,
    UGC_TOPIC_IDEAS,
    CAST_PRESETS,
    LOCATION_PRESETS,
    generatePackOutline,
    DURATION_PRESETS,
    clampMaxClipSeconds,
    formatClipBreakdown,
    computeClipPlan,
    parseDurationSeconds,
    parseApproximateSeconds,
    distributeShotDurations,
    toSafeSlug
  };

  if (typeof window !== 'undefined') {
    window.StoryBuilderGenerator = exportedApi;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportedApi;
  }
})();
