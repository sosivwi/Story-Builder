(() => {
  'use strict';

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

  function distributeShots(sceneCount, shotCount) {
    const scenes = Math.max(2, Math.min(10, Number(sceneCount) || 4));
    const totalShots = Math.max(scenes, Math.min(80, Number(shotCount) || scenes * 3));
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

  function parseApproximateSeconds(mainLengthText, sceneCount, shotCount) {
    const raw = String(mainLengthText || '').toLowerCase();
    const secMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*sec/);
    if (secMatch) {
      const a = Number(secMatch[1]);
      const b = secMatch[2] ? Number(secMatch[2]) : a;
      return Math.max(12, Math.round((a + b) / 2));
    }
    const minMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*min/);
    if (minMatch) {
      const a = Number(minMatch[1]);
      const b = minMatch[2] ? Number(minMatch[2]) : a;
      return Math.max(20, Math.round(((a + b) / 2) * 60));
    }
    const fallbackShots = Math.max(3, Number(shotCount) || (Number(sceneCount) || 3) * 3);
    return fallbackShots * 5;
  }

  function generateUgcOutline(state, variationIndex = 0) {
    const { scenes, totalShots, allocations } = distributeShots(state.sceneCount, state.shotCount);
    const totalSec = parseApproximateSeconds(state.mainLength, scenes, totalShots);
    const secPerShot = Math.max(3, Math.round(totalSec / totalShots));
    const wordsPerShot = secPerShot * 3;
    const totalWordBudget = totalSec * 3;

    const suppliedProduct = stripUgcBuzzwords(state.ugcProduct || '');
    const suppliedAudience = stripUgcBuzzwords(state.ugcAudience || '');
    const suppliedProblem = stripUgcBuzzwords(state.ugcProblemMoment || '');
    const suppliedVisualSource = String(state.ugcVisualSource || 'Product in hand').trim();
    const suppliedVisualNotes = stripUgcBuzzwords(state.ugcVisualNotes || '');
    const roughIdeaClean = stripUgcBuzzwords(cleanUserIdea(state.roughIdea, false));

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
      const sceneSec = alloc.count * secPerShot;
      const sceneWords = sceneSec * 3;
      const meta = `${shotLabel}, ~${sceneSec}s | ~${sceneWords} spoken words`;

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
    const platformsSummary = activePlatforms.length ? activePlatforms.join(', ') : 'YouTube, Instagram, and Facebook';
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
      pacingNotes: `UGC voice-note pacing: ~3 spoken words/sec (~${totalWordBudget} words over ~${totalSec}s; ~${wordsPerShot} words per ${secPerShot}s shot).`,
      shotFramingRules: 'Use punchy opening cuts (1.5-2.5s), vary handheld shot sizes/angles across beats, allow a calmer ending beat, and trim clips before morphing drift.',
      visualMedium: 'Natural handheld phone camera footage (everyday realism)',
      visualColorLighting: 'Soft natural window light, true-to-life skin and object color, and clean frames free of artificial filters, text, or watermarks.',
      sfxMusicBalance: 'Keep voice-note speech forward and clear; use minimal natural room tone unless background music is provided.',
      characterRefLock: 'Lock presenter appearance and product packaging details against saved reference frames across every cut.',
      recurringContinuityNotes: 'Keep room background, clothing, props, and product label orientation consistent across all shots.',
      clipAudioMode: 'With audio (dialogue / ambient SFX)',
      sceneTransitionNotes: 'Cut cleanly on natural breath pauses between beats for an authentic single-creator flow.'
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
    const rawIdea = cleanUserIdea(state.roughIdea, isHealth);

    const matchedIdea = TOPIC_IDEAS.find((item) => item.id === state.selectedTopicId)
      || TOPIC_IDEAS.find((item) => item.pillar === state.topicPillar)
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

    const { scenes, totalShots, allocations } = distributeShots(state.sceneCount, state.shotCount);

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
      const locObj = locations.length ? locations[idx % locations.length] : null;
      const locName = locObj && typeof locObj.name === 'string' ? locObj.name.trim() : '';
      const sceneMeta = locName ? `${shotLabel}, ${locName}` : shotLabel;

      if (idx === 0) {
        return `Scene ${alloc.sceneIndex} (${sceneMeta}): Opening hook showing ${subjectPhrase}.`;
      }
      if (idx === scenes - 1) {
        return `Scene ${alloc.sceneIndex} (${sceneMeta}): Payoff and closing takeaway.`;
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
    const platformsSummary = activePlatforms.length ? activePlatforms.join(', ') : 'YouTube, Instagram, and Facebook';
    const ratioSummary = [state.primaryAspectRatio, state.customAspectRatio].filter((v) => String(v || '').trim()).join(' | ') || '16:9 / 9:16';

    const flowNotes = [
      `Target: ${scenes} scenes / ${totalShots} shots (${ratioSummary}).`,
      'Generate one scene at a time in Google Flow and pause to report credit usage.',
      'Match target aspect ratio and attach cast/location references per shot.',
      'Skip existing clips in clips/ without altering original files.',
      'Edit copies only inside work/ and run full audio/video checks before export.'
    ].join('\n');

    const platformFormattingNotes = `Formatting for ${platformsSummary}: keep subjects centered for 9:16 safe margins and captions readable.`;
    const pacingNotes = `Target ${state.mainLength || '2-3 min'} across ${scenes} scenes and ${totalShots} shots.`;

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
      pacingNotes,
      shotFramingRules: 'Open with fast 1.5-2.5s cuts, vary shot sizes and camera angles between cuts, hold a longer ending beat, and trim tails before morphing drift.',
      visualMedium: 'Clean grounded visual medium matched to the genre and target format',
      visualColorLighting: 'Consistent palette, line/detail clarity, lighting direction, and shadows across cuts; zero baked-in text, watermarks, or morphing drift.',
      sfxMusicBalance: 'Keep dialogue and voiceover cleanly forward; tuck SFX accents and underscore underneath so speech stays clear.',
      characterRefLock: 'Lock cast appearance and key subject proportions using saved reference sheets before rendering video.',
      recurringContinuityNotes: 'Maintain consistent props, vehicles, signage, and location geometry from scene to scene.',
      clipAudioMode: 'With audio (dialogue / ambient SFX)',
      sceneTransitionNotes: 'Use clean audio-led straight cuts or brief visual bridges matching each scene shift.'
    };
  }

  window.StoryBuilderGenerator = {
    CHANNEL_GUARDRAIL_PRESETS,
    TOPIC_PILLARS,
    TOPIC_IDEAS,
    UGC_TOPIC_IDEAS,
    CAST_PRESETS,
    LOCATION_PRESETS,
    generatePackOutline,
    parseApproximateSeconds,
    toSafeSlug
  };
})();
